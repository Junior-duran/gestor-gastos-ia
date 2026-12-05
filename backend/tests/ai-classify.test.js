import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import aiServiceModule from '../src/services/ai/aiService.js';
import classifierModule from '../src/services/ai/classifier.js';
import categoriesModule from '../src/services/ai/categories.js';
import aiRoutesModule from '../src/routes/aiRoutes.js';

const { createAiService } = aiServiceModule;
const { parseClassification, buildClassificationMessages } = classifierModule;
const { DEFAULT_CATEGORIES, matchCategory } = categoriesModule;
const { createAiRouter } = aiRoutesModule;

const config = { provider: 'ollama', baseUrl: 'http://ollama-prueba:11434', textModel: 'llama3.2' };

function chatClient(content) {
  const calls = [];
  return {
    calls,
    chat: async (params) => {
      calls.push(params);
      return { message: { content } };
    },
  };
}

const offlineClient = {
  chat: async () => {
    throw new Error('connect ECONNREFUSED');
  },
};

const signedIn = (req, _res, next) => {
  req.userId = 'usuario-1';
  next();
};

function buildApp(client) {
  const app = express();
  app.use(express.json());
  app.use(
    '/api/ai',
    createAiRouter(createAiService({ config, client }), { authenticate: signedIn })
  );
  return app;
}

describe('matchCategory', () => {
  it('ignora mayúsculas y tildes', () => {
    expect(matchCategory('alimentacion', DEFAULT_CATEGORIES)).toBe('Alimentación');
    expect(matchCategory(' TRANSPORTE ', DEFAULT_CATEGORIES)).toBe('Transporte');
  });

  it('devuelve null si la categoría no existe', () => {
    expect(matchCategory('Mascotas', DEFAULT_CATEGORIES)).toBeNull();
  });
});

describe('parseClassification', () => {
  it('acepta una respuesta válida y limita la confianza entre 0 y 1', () => {
    const result = parseClassification('{"category":"Salud","confidence":1.7}', DEFAULT_CATEGORIES);
    expect(result).toEqual({ category: 'Salud', confidence: 1 });
  });

  it('usa Otros si la IA propone una categoría desconocida', () => {
    const result = parseClassification(
      '{"category":"Mascotas","confidence":0.8}',
      DEFAULT_CATEGORIES
    );
    expect(result).toEqual({ category: 'Otros', confidence: 0 });
  });

  it('usa Otros si la respuesta no es JSON', () => {
    expect(parseClassification('no sé', DEFAULT_CATEGORIES).category).toBe('Otros');
  });
});

describe('buildClassificationMessages', () => {
  it('incluye las categorías permitidas y los datos del gasto', () => {
    const [system, user] = buildClassificationMessages(
      { description: 'Gasolina', merchant: 'Shell', amount: 1500 },
      ['Transporte', 'Otros']
    );
    expect(system.content).toContain('Transporte (combustible, pasajes, taxi, peajes); Otros');
    expect(user.content).toContain('Comercio: Shell');
    expect(user.content).toContain('Monto: 1500');
  });
});

describe('aiService.classifyExpense', () => {
  it('envía el modelo de texto con temperatura 0 y devuelve la categoría', async () => {
    const client = chatClient('{"category":"Transporte","confidence":0.92}');
    const service = createAiService({ config, client });

    const result = await service.classifyExpense({ description: 'Taxi al aeropuerto' });

    expect(result).toEqual({ category: 'Transporte', confidence: 0.92, model: 'llama3.2' });
    expect(client.calls[0].model).toBe('llama3.2');
    expect(client.calls[0].options.temperature).toBe(0);
  });

  it('agrega Otros cuando se envían categorías propias', async () => {
    const client = chatClient('{"category":"Otros","confidence":0.4}');
    const service = createAiService({ config, client });

    await service.classifyExpense({ description: 'Regalo' }, ['Comida', 'Viajes']);

    expect(client.calls[0].format.properties.category.enum).toEqual(['Comida', 'Viajes', 'Otros']);
  });
});

describe('POST /api/ai/classify', () => {
  it('responde 200 con la categoría sugerida', async () => {
    const app = buildApp(chatClient('{"category":"Alimentación","confidence":0.88}'));
    const response = await request(app)
      .post('/api/ai/classify')
      .send({ description: 'Compra en el supermercado', amount: 2350.5 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ category: 'Alimentación', confidence: 0.88 });
  });

  it('responde 400 si falta la descripción', async () => {
    const response = await request(buildApp(chatClient('{}')))
      .post('/api/ai/classify')
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error.message).toMatch(/obligatoria/);
  });

  it('responde 400 si el monto es negativo', async () => {
    const response = await request(buildApp(chatClient('{}')))
      .post('/api/ai/classify')
      .send({ description: 'Cine', amount: -5 });

    expect(response.status).toBe(400);
  });

  it('responde 503 si Ollama no está disponible', async () => {
    const response = await request(buildApp(offlineClient))
      .post('/api/ai/classify')
      .send({ description: 'Cine' });

    expect(response.status).toBe(503);
    expect(response.body.error.message).toMatch(/ECONNREFUSED/);
  });
});
