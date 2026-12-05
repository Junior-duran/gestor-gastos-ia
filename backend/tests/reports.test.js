import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { createInMemoryPrisma, registerAndGetToken } from './helpers/inMemoryPrisma.js';

let token;
let categoryIds;

function auth(req, sessionToken = token) {
  return req.set('Authorization', `Bearer ${sessionToken}`);
}

function addExpense(amount, date, category, sessionToken = token) {
  return auth(request(app).post('/api/expenses'), sessionToken).send({
    amount,
    date,
    description: `Gasto ${category}`,
    categoryId: categoryIds[category],
  });
}

function addBudget(amount, category, month = 11, year = 2026) {
  return auth(request(app).post('/api/budgets')).send({
    amount,
    month,
    year,
    categoryId: categoryIds[category],
  });
}

beforeEach(async () => {
  process.env.JWT_SECRET = 'secreto-de-pruebas';
  app.locals.prisma = createInMemoryPrisma();
  ({ token } = await registerAndGetToken(app));
  const { body } = await auth(request(app).get('/api/categories'));
  categoryIds = Object.fromEntries(body.categories.map((c) => [c.name, c.id]));

  await addExpense(100.1, '2026-10-31', 'Alimentación');
  await addExpense(200.2, '2026-11-01', 'Alimentación');
  await addExpense(50, '2026-11-30', 'Transporte');
  await addExpense(30, '2026-11-15', 'Alimentación');
  await addExpense(999, '2025-11-15', 'Alimentación');
});

afterAll(() => {
  delete app.locals.prisma;
});

describe('GET /api/reports/monthly', () => {
  it('devuelve los 12 meses del año con el total gastado en cada uno', async () => {
    const response = await auth(request(app).get('/api/reports/monthly').query({ year: 2026 }));

    expect(response.status).toBe(200);
    expect(response.body.year).toBe(2026);
    expect(response.body.months).toHaveLength(12);
    expect(response.body.months[9]).toEqual({ month: 10, total: 100.1 });
    expect(response.body.months[10]).toEqual({ month: 11, total: 280.2 });
    expect(response.body.months[0]).toEqual({ month: 1, total: 0 });
    expect(response.body.total).toBe(380.3);
  });

  it('no incluye gastos de otros usuarios', async () => {
    const other = await registerAndGetToken(app);
    await addExpense(5000, '2026-11-10', 'Compras', other.token);

    const response = await auth(request(app).get('/api/reports/monthly').query({ year: 2026 }));

    expect(response.body.total).toBe(380.3);
  });

  it('exige un año válido', async () => {
    const response = await auth(request(app).get('/api/reports/monthly'));

    expect(response.status).toBe(400);
    expect(response.body.error.details).toHaveProperty('year');
  });
});

describe('GET /api/reports/by-category', () => {
  it('agrupa el mes por categoría, de mayor a menor gasto', async () => {
    const response = await auth(
      request(app).get('/api/reports/by-category').query({ month: 11, year: 2026 })
    );

    expect(response.status).toBe(200);
    expect(response.body.total).toBe(280.2);
    expect(response.body.categories).toEqual([
      expect.objectContaining({ name: 'Alimentación', total: 230.2, count: 2 }),
      expect.objectContaining({ name: 'Transporte', total: 50, count: 1 }),
    ]);
    expect(response.body.categories[0]).toHaveProperty('color');
  });

  it('exige mes y año', async () => {
    const response = await auth(request(app).get('/api/reports/by-category').query({ year: 2026 }));

    expect(response.status).toBe(400);
    expect(response.body.error.details).toHaveProperty('month');
  });
});

describe('GET /api/reports/budget-status', () => {
  it('compara lo gastado con cada presupuesto del mes', async () => {
    await addBudget(200, 'Alimentación');
    await addBudget(100, 'Transporte');
    await addBudget(500, 'Salud');

    const response = await auth(
      request(app).get('/api/reports/budget-status').query({ month: 11, year: 2026 })
    );

    expect(response.status).toBe(200);
    const byName = Object.fromEntries(response.body.budgets.map((b) => [b.category.name, b]));
    expect(byName.Alimentación).toMatchObject({
      budget: 200,
      spent: 230.2,
      remaining: -30.2,
      percentage: 115.1,
      exceeded: true,
    });
    expect(byName.Transporte).toMatchObject({ spent: 50, remaining: 50, exceeded: false });
    expect(byName.Salud).toMatchObject({ spent: 0, percentage: 0, exceeded: false });
    expect(response.body.totals).toEqual({ budget: 800, spent: 280.2, remaining: 519.8 });
  });

  it('devuelve una lista vacía si no hay presupuestos ese mes', async () => {
    const response = await auth(
      request(app).get('/api/reports/budget-status').query({ month: 1, year: 2026 })
    );

    expect(response.body.budgets).toEqual([]);
    expect(response.body.totals).toEqual({ budget: 0, spent: 0, remaining: 0 });
  });
});

it('los reportes exigen sesión iniciada', async () => {
  const response = await request(app).get('/api/reports/monthly').query({ year: 2026 });

  expect(response.status).toBe(401);
});
