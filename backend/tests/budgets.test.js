import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { createInMemoryPrisma, registerAndGetToken } from './helpers/inMemoryPrisma.js';

let token;
let categoryIds;

function auth(req, sessionToken = token) {
  return req.set('Authorization', `Bearer ${sessionToken}`);
}

async function createBudget(overrides = {}, sessionToken = token) {
  return auth(request(app).post('/api/budgets'), sessionToken).send({
    amount: 8000,
    month: 11,
    year: 2026,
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

describe('POST /api/budgets', () => {
  it('crea un presupuesto mensual por categoría', async () => {
    const response = await createBudget();

    expect(response.status).toBe(201);
    expect(response.body.budget).toMatchObject({ amount: 8000, month: 11, year: 2026 });
    expect(response.body.budget.category.name).toBe('Alimentación');
  });

  it('responde 409 si ya existe un presupuesto para esa categoría y mes', async () => {
    await createBudget();

    const response = await createBudget({ amount: 5000 });

    expect(response.status).toBe(409);
    expect(response.body.error.message).toMatch(/presupuesto/i);
  });

  it('permite la misma categoría y mes para otro usuario', async () => {
    await createBudget();
    const other = await registerAndGetToken(app);

    const response = await createBudget({}, other.token);

    expect(response.status).toBe(201);
  });

  it('valida monto, mes, año y categoría', async () => {
    const response = await createBudget({ amount: 0, month: 13, year: 1999, categoryId: '' });

    expect(response.status).toBe(400);
    expect(Object.keys(response.body.error.details).sort()).toEqual([
      'amount',
      'categoryId',
      'month',
      'year',
    ]);
  });

  it('rechaza una categoría que no existe', async () => {
    const response = await createBudget({ categoryId: 'no-existe' });

    expect(response.status).toBe(400);
    expect(response.body.error.details).toHaveProperty('categoryId');
  });
});

describe('GET /api/budgets', () => {
  beforeEach(async () => {
    await createBudget({ month: 10 });
    await createBudget({ month: 11, categoryId: categoryIds.Transporte, amount: 3000 });
    await createBudget({ month: 11 });
  });

  it('lista solo los presupuestos del usuario, del mes más reciente al más antiguo', async () => {
    const other = await registerAndGetToken(app);
    await createBudget({ month: 12 }, other.token);

    const response = await auth(request(app).get('/api/budgets'));

    expect(response.status).toBe(200);
    expect(response.body.budgets).toHaveLength(3);
    expect(response.body.budgets.map((b) => b.month)).toEqual([11, 11, 10]);
  });

  it('filtra por mes y año', async () => {
    const response = await auth(request(app).get('/api/budgets').query({ month: 11, year: 2026 }));

    expect(response.body.budgets).toHaveLength(2);
    expect(response.body.budgets.every((b) => b.month === 11)).toBe(true);
  });

  it('rechaza filtros inválidos', async () => {
    const response = await auth(request(app).get('/api/budgets').query({ month: 0 }));

    expect(response.status).toBe(400);
  });
});

describe('PUT y DELETE /api/budgets/:id', () => {
  it('actualiza el monto y elimina un presupuesto propio', async () => {
    const { body } = await createBudget();
    const id = body.budget.id;

    const updated = await auth(request(app).put(`/api/budgets/${id}`)).send({ amount: 9500.75 });
    const removed = await auth(request(app).delete(`/api/budgets/${id}`));
    const list = await auth(request(app).get('/api/budgets'));

    expect(updated.status).toBe(200);
    expect(updated.body.budget.amount).toBe(9500.75);
    expect(removed.status).toBe(204);
    expect(list.body.budgets).toHaveLength(0);
  });

  it('responde 409 si la edición choca con otro presupuesto del mismo mes y categoría', async () => {
    await createBudget({ month: 10 });
    const { body } = await createBudget({ month: 11 });

    const response = await auth(request(app).put(`/api/budgets/${body.budget.id}`)).send({
      month: 10,
    });

    expect(response.status).toBe(409);
  });

  it('responde 404 al editar o borrar el presupuesto de otro usuario', async () => {
    const { body } = await createBudget();
    const other = await registerAndGetToken(app);
    const id = body.budget.id;

    const updated = await auth(request(app).put(`/api/budgets/${id}`), other.token).send({
      amount: 1,
    });
    const removed = await auth(request(app).delete(`/api/budgets/${id}`), other.token);

    expect(updated.status).toBe(404);
    expect(removed.status).toBe(404);
  });

  it('exige sesión iniciada', async () => {
    const response = await request(app).get('/api/budgets');

    expect(response.status).toBe(401);
  });
});
