import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { createInMemoryPrisma, registerAndGetToken } from './helpers/inMemoryPrisma.js';

let token;
let categoryIds;

function auth(req, sessionToken = token) {
  return req.set('Authorization', `Bearer ${sessionToken}`);
}

async function createExpense(overrides = {}, sessionToken = token) {
  return auth(request(app).post('/api/expenses'), sessionToken).send({
    amount: 250.5,
    description: 'Compra semanal',
    merchant: 'Supermercado Central',
    date: '2026-11-10',
    categoryId: categoryIds.Alimentación,
    ...overrides,
  });
}

beforeEach(async () => {
  process.env.JWT_SECRET = 'secreto-de-pruebas';
  app.locals.prisma = createInMemoryPrisma();
  ({ token } = await registerAndGetToken(app));
  const { body } = await auth(request(app).get('/api/categories'));
  categoryIds = Object.fromEntries(body.categories.map((c) => [c.name, c.id]));
});

afterAll(() => {
  delete app.locals.prisma;
});

describe('POST /api/expenses', () => {
  it('registra un gasto y devuelve el monto como número con su categoría', async () => {
    const response = await createExpense();

    expect(response.status).toBe(201);
    expect(response.body.expense).toMatchObject({
      amount: 250.5,
      description: 'Compra semanal',
      merchant: 'Supermercado Central',
      categoryId: categoryIds.Alimentación,
    });
    expect(response.body.expense.category.name).toBe('Alimentación');
  });

  it('rechaza montos no positivos, con más de 2 decimales o sin categoría', async () => {
    const negative = await createExpense({ amount: -5 });
    const decimals = await createExpense({ amount: 10.555 });
    const noCategory = await createExpense({ categoryId: undefined });

    expect(negative.status).toBe(400);
    expect(negative.body.error.details).toHaveProperty('amount');
    expect(decimals.status).toBe(400);
    expect(noCategory.body.error.details).toHaveProperty('categoryId');
  });

  it('rechaza una categoría que no existe', async () => {
    const response = await createExpense({ categoryId: 'no-existe' });

    expect(response.status).toBe(400);
    expect(response.body.error.details).toHaveProperty('categoryId');
  });

  it('rechaza una fecha inválida', async () => {
    const response = await createExpense({ date: '2026-13-45' });

    expect(response.status).toBe(400);
    expect(response.body.error.details).toHaveProperty('date');
  });

  it('exige sesión iniciada', async () => {
    const response = await request(app).post('/api/expenses').send({});

    expect(response.status).toBe(401);
  });
});

describe('GET /api/expenses', () => {
  beforeEach(async () => {
    await createExpense({ description: 'Octubre', date: '2026-10-05' });
    await createExpense({
      description: 'Pasaje',
      date: '2026-11-15',
      categoryId: categoryIds.Transporte,
    });
    await createExpense({ description: 'Noviembre', date: '2026-11-30' });
  });

  it('lista solo los gastos del usuario, del más reciente al más antiguo', async () => {
    const other = await registerAndGetToken(app);
    await createExpense({ description: 'Ajeno' }, other.token);

    const response = await auth(request(app).get('/api/expenses'));

    expect(response.status).toBe(200);
    expect(response.body.expenses.map((e) => e.description)).toEqual([
      'Noviembre',
      'Pasaje',
      'Octubre',
    ]);
    expect(response.body.pagination).toMatchObject({ page: 1, total: 3, totalPages: 1 });
  });

  it('filtra por rango de fechas incluyendo el último día completo', async () => {
    const response = await auth(
      request(app).get('/api/expenses').query({ from: '2026-11-01', to: '2026-11-30' })
    );

    expect(response.body.expenses.map((e) => e.description)).toEqual(['Noviembre', 'Pasaje']);
  });

  it('filtra por categoría', async () => {
    const response = await auth(
      request(app).get('/api/expenses').query({ categoryId: categoryIds.Transporte })
    );

    expect(response.body.expenses.map((e) => e.description)).toEqual(['Pasaje']);
  });

  it('pagina los resultados', async () => {
    const response = await auth(request(app).get('/api/expenses').query({ page: 2, limit: 2 }));

    expect(response.body.expenses.map((e) => e.description)).toEqual(['Octubre']);
    expect(response.body.pagination).toMatchObject({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  it('rechaza filtros inválidos', async () => {
    const badRange = await auth(
      request(app).get('/api/expenses').query({ from: '2026-12-01', to: '2026-11-01' })
    );
    const badLimit = await auth(request(app).get('/api/expenses').query({ limit: 500 }));

    expect(badRange.status).toBe(400);
    expect(badLimit.status).toBe(400);
  });
});

describe('GET, PUT y DELETE /api/expenses/:id', () => {
  it('obtiene, actualiza y elimina un gasto propio', async () => {
    const { body } = await createExpense();
    const id = body.expense.id;

    const found = await auth(request(app).get(`/api/expenses/${id}`));
    const updated = await auth(request(app).put(`/api/expenses/${id}`)).send({
      amount: 300,
      categoryId: categoryIds.Compras,
    });
    const removed = await auth(request(app).delete(`/api/expenses/${id}`));
    const afterDelete = await auth(request(app).get(`/api/expenses/${id}`));

    expect(found.status).toBe(200);
    expect(updated.status).toBe(200);
    expect(updated.body.expense).toMatchObject({ amount: 300, description: 'Compra semanal' });
    expect(updated.body.expense.category.name).toBe('Compras');
    expect(removed.status).toBe(204);
    expect(afterDelete.status).toBe(404);
  });

  it('responde 404 al intentar ver, editar o borrar el gasto de otro usuario', async () => {
    const { body } = await createExpense();
    const other = await registerAndGetToken(app);
    const id = body.expense.id;

    const found = await auth(request(app).get(`/api/expenses/${id}`), other.token);
    const updated = await auth(request(app).put(`/api/expenses/${id}`), other.token).send({
      amount: 1,
    });
    const removed = await auth(request(app).delete(`/api/expenses/${id}`), other.token);

    expect(found.status).toBe(404);
    expect(updated.status).toBe(404);
    expect(removed.status).toBe(404);
  });

  it('rechaza una actualización sin campos o con datos inválidos', async () => {
    const { body } = await createExpense();
    const id = body.expense.id;

    const empty = await auth(request(app).put(`/api/expenses/${id}`)).send({});
    const invalid = await auth(request(app).put(`/api/expenses/${id}`)).send({ description: '' });

    expect(empty.status).toBe(400);
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.details).toHaveProperty('description');
  });
});
