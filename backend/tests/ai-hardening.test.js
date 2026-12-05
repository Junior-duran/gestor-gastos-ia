import { describe, it, expect, beforeAll } from 'vitest';
import express from 'express';
import request from 'supertest';
import aiServiceModule from '../src/services/ai/aiService.js';
import ollamaClientModule from '../src/services/ai/ollamaClient.js';
import monthlyReportModule from '../src/services/ai/monthlyReport.js';
import aiRoutesModule from '../src/routes/aiRoutes.js';
import jwtModule from '../src/utils/jwt.js';

const { createAiService } = aiServiceModule;
const { createOllamaClient } = ollamaClientModule;
const { createMonthlyReport } = monthlyReportModule;
const { createAiRouter } = aiRoutesModule;
const { signUserToken } = jwtModule;

const config = {
  provider: 'ollama',
  baseUrl: 'http://ollama-prueba:11434',
  textModel: 'llama3.2',
  visionModel: 'qwen2.5vl:3b',
};

const readyClient = {
  list: async () => ({ models: [{ name: 'llama3.2:latest' }, { name: 'qwen2.5vl:3b' }] }),
  chat: async () => ({ message: { content: '{"category":"Alimentación","confidence":0.9}' } }),
};

function failingClient(error) {
  return { ...readyClient, chat: async () => Promise.reject(error) };
}

function namedError(name, message = name) {
  const error = new Error(message);
  error.name = name;
  return error;
}

const hangingFetch = (_url, { signal }) =>
  new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
  });

function fakePrisma() {
  const saved = [];
  return {
    saved,
    expense: {
      findMany: async () => [{ amount: '1200.00', categoryId: 'c-ali' }],
    },
    budget: { findMany: async () => [{ amount: '1000.00', categoryId: 'c-ali' }] },
    category: { findMany: async () => [{ id: 'c-ali', name: 'Alimentación' }] },
    aiRecommendation: {
      create: async ({ data }) => {
        saved.push(data);
        return data;
      },
    },
  };
}

const signedIn = (req, _res, next) => {
  req.userId = 'usuario-1';
  next();
};

function buildApp({ client = readyClient, prisma = fakePrisma(), authenticate } = {}) {
  const aiService = createAiService({ config, client });
  const options = { monthlyReport: createMonthlyReport({ aiService, prisma }) };
  if (authenticate) options.authenticate = authenticate;
  const app = express();
  app.use(express.json());
  app.use('/api/ai', createAiRouter(aiService, options));
  return app;
}

describe('autenticación de /api/ai', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'secreto-de-pruebas';
  });

  it.each([
    ['get', '/api/ai/status'],
    ['post', '/api/ai/classify'],
    ['post', '/api/ai/receipt'],
    ['get', '/api/ai/summary'],
  ])('%s %s responde 401 sin token', async (method, path) => {
    const response = await request(buildApp())[method](path);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: { message: 'Debes iniciar sesión' } });
  });

  it('rechaza un token inválido', async () => {
    const response = await request(buildApp())
      .get('/api/ai/status')
      .set('Authorization', 'Bearer token-falso');

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe('Sesión inválida o expirada');
  });

  it('usa el usuario del token para el resumen mensual', async () => {
    const prisma = fakePrisma();
    const response = await request(buildApp({ prisma }))
      .get('/api/ai/summary?month=11&year=2026')
      .set('Authorization', `Bearer ${signUserToken('usuario-jwt')}`);

    expect(response.status).toBe(200);
    expect(prisma.saved.every((s) => s.userId === 'usuario-jwt')).toBe(true);
  });
});

describe('errores de la IA', () => {
  it('responde 504 si Ollama supera el tiempo máximo', async () => {
    const client = failingClient(namedError('TimeoutError'));
    const response = await request(buildApp({ client, authenticate: signedIn }))
      .post('/api/ai/classify')
      .send({ description: 'Almuerzo' });

    expect(response.status).toBe(504);
    expect(response.body.error.message).toMatch(/tardó demasiado/);
  });

  it('indica cómo instalar el modelo si no existe', async () => {
    const error = new Error('model "llama3.2" not found');
    error.status_code = 404;
    const response = await request(
      buildApp({ client: failingClient(error), authenticate: signedIn })
    )
      .post('/api/ai/classify')
      .send({ description: 'Almuerzo' });

    expect(response.status).toBe(503);
    expect(response.body.error.message).toBe(
      'El modelo llama3.2 no está instalado en Ollama. Ejecuta: ollama pull llama3.2'
    );
  });

  it('el resumen devuelve resumen, cifras y alertas aunque la IA tarde demasiado', async () => {
    const client = failingClient(namedError('TimeoutError'));
    const response = await request(buildApp({ client, authenticate: signedIn })).get(
      '/api/ai/summary?month=11&year=2026'
    );

    expect(response.status).toBe(200);
    expect(response.body.summary).toMatch(/Superaste el presupuesto de Alimentación/);
    expect(response.body.recommendations).toEqual([]);
    expect(response.body.alerts).toHaveLength(1);
    expect(response.body.aiError).toMatch(/tardó demasiado/);
  });

  it('el cliente corta las peticiones que superan el tiempo máximo', async () => {
    const client = createOllamaClient({ ...config, timeoutMs: 20 }, { fetch: hangingFetch });
    const aiService = createAiService({ config, client });

    await expect(aiService.classifyExpense({ description: 'Almuerzo' })).rejects.toMatchObject({
      status: 504,
    });
  });
});

describe('validación de entradas', () => {
  const app = buildApp({ authenticate: signedIn });

  it.each([
    ['más de 30 categorías', { description: 'Taxi', categories: Array(31).fill('Otros') }],
    ['categoría demasiado larga', { description: 'Taxi', categories: ['x'.repeat(51)] }],
    ['comercio demasiado largo', { description: 'Taxi', merchant: 'x'.repeat(101) }],
    ['monto negativo', { description: 'Taxi', amount: -5 }],
  ])('classify rechaza %s', async (_caso, body) => {
    const response = await request(app).post('/api/ai/classify').send(body);
    expect(response.status).toBe(400);
    expect(response.body.error.message).toBeTruthy();
  });

  it('classify rechaza un cuerpo que no es un objeto', async () => {
    const response = await request(app).post('/api/ai/classify').send(['Taxi']);
    expect(response.status).toBe(400);
    expect(response.body.error.message).toMatch(/obligatoria/);
  });

  it('receipt valida las categorías antes que la imagen', async () => {
    const response = await request(app)
      .post('/api/ai/receipt')
      .send({ image: 'abc', categories: [] });
    expect(response.status).toBe(400);
    expect(response.body.error.message).toMatch(/categorías/);
  });
});
