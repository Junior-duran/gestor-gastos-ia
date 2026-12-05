import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { createInMemoryPrisma, registerAndGetToken } from './helpers/inMemoryPrisma.js';

let token;

beforeEach(async () => {
  process.env.JWT_SECRET = 'secreto-de-pruebas';
  app.locals.prisma = createInMemoryPrisma();
  ({ token } = await registerAndGetToken(app));
});

afterAll(() => {
  delete app.locals.prisma;
});

describe('GET /api/categories', () => {
  it('crea las categorías base la primera vez y las devuelve ordenadas por nombre', async () => {
    const response = await request(app)
      .get('/api/categories')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    const names = response.body.categories.map((category) => category.name);
    expect(names).toContain('Alimentación');
    expect(names).toContain('Otros');
    expect(names).toEqual([...names].sort());
  });

  it('no duplica las categorías en llamadas posteriores', async () => {
    const first = await request(app).get('/api/categories').set('Authorization', `Bearer ${token}`);
    const second = await request(app)
      .get('/api/categories')
      .set('Authorization', `Bearer ${token}`);

    expect(second.body.categories).toHaveLength(first.body.categories.length);
  });

  it('exige sesión iniciada', async () => {
    const response = await request(app).get('/api/categories');

    expect(response.status).toBe(401);
  });
});
