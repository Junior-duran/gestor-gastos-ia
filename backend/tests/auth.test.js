import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

function createInMemoryPrisma() {
  const users = [];
  return {
    user: {
      findUnique: async ({ where }) =>
        users.find((user) => (where.id ? user.id === where.id : user.email === where.email)) ??
        null,
      create: async ({ data }) => {
        const now = new Date();
        const user = { id: `user-${users.length + 1}`, createdAt: now, updatedAt: now, ...data };
        users.push(user);
        return user;
      },
    },
  };
}

const validUser = { name: 'Ana Pérez', email: 'Ana@Correo.com', password: 'claveSegura1' };

async function registerUser(overrides = {}) {
  return request(app)
    .post('/api/auth/register')
    .send({ ...validUser, ...overrides });
}

beforeEach(() => {
  process.env.JWT_SECRET = 'secreto-de-pruebas';
  process.env.JWT_EXPIRES_IN = '1h';
  app.locals.prisma = createInMemoryPrisma();
});

afterAll(() => {
  delete app.locals.prisma;
});

describe('POST /api/auth/register', () => {
  it('crea la cuenta y devuelve un token sin exponer la contraseña', async () => {
    const response = await registerUser();

    expect(response.status).toBe(201);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({ name: 'Ana Pérez', email: 'ana@correo.com' });
    expect(response.body.user).not.toHaveProperty('passwordHash');
    expect(response.body.user).not.toHaveProperty('password');
  });

  it('rechaza un correo ya registrado sin importar mayúsculas', async () => {
    await registerUser();

    const response = await registerUser({ email: 'ANA@correo.com' });

    expect(response.status).toBe(409);
    expect(response.body.error.message).toMatch(/correo/i);
  });

  it('devuelve 400 con el detalle de cada campo inválido', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: '  ', email: 'no-es-correo', password: 'corta' });

    expect(response.status).toBe(400);
    expect(response.body.error.details).toHaveProperty('name');
    expect(response.body.error.details).toHaveProperty('email');
    expect(response.body.error.details).toHaveProperty('password');
  });

  it('devuelve 400 cuando el cuerpo no es JSON válido', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":');

    expect(response.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('inicia sesión con credenciales correctas', async () => {
    await registerUser();

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ana@correo.com', password: validUser.password });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user.email).toBe('ana@correo.com');
  });

  it('responde 401 con el mismo mensaje si la contraseña es incorrecta o el correo no existe', async () => {
    await registerUser();

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ana@correo.com', password: 'otraClave99' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nadie@correo.com', password: 'otraClave99' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.error.message).toBe(unknownEmail.body.error.message);
  });

  it('devuelve 400 si faltan credenciales', async () => {
    const response = await request(app).post('/api/auth/login').send({});

    expect(response.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  it('devuelve el usuario de la sesión', async () => {
    const { body } = await registerUser();

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${body.token}`);

    expect(response.status).toBe(200);
    expect(response.body.user).toMatchObject({ id: body.user.id, email: 'ana@correo.com' });
    expect(response.body.user).not.toHaveProperty('passwordHash');
  });

  it('responde 401 sin token', async () => {
    const response = await request(app).get('/api/auth/me');

    expect(response.status).toBe(401);
  });

  it('responde 401 con un token inválido', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer token-falso');

    expect(response.status).toBe(401);
  });
});

describe('rutas inexistentes', () => {
  it('responden 404 en formato JSON', async () => {
    const response = await request(app).get('/api/no-existe');

    expect(response.status).toBe(404);
    expect(response.body.error.message).toEqual(expect.any(String));
  });
});
