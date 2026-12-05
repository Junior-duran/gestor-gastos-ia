import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import aiServiceModule from '../src/services/ai/aiService.js';
import receiptReaderModule from '../src/services/ai/receiptReader.js';
import receiptImageModule from '../src/services/ai/receiptImage.js';
import categoriesModule from '../src/services/ai/categories.js';
import aiRoutesModule from '../src/routes/aiRoutes.js';

const { createAiService } = aiServiceModule;
const { parseReceipt, normalizeDate, normalizeAmount, normalizeCurrency } = receiptReaderModule;
const { parseReceiptImage, MAX_IMAGE_BYTES } = receiptImageModule;
const { DEFAULT_CATEGORIES } = categoriesModule;
const { createAiRouter } = aiRoutesModule;

const config = {
  provider: 'ollama',
  baseUrl: 'http://ollama-prueba:11434',
  textModel: 'llama3.2',
  visionModel: 'qwen2.5vl:3b',
};

const PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const JPEG_BASE64 = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]).toString('base64');

const receiptJson = JSON.stringify({
  merchant: 'Supermercados La Sirena',
  date: '15/11/2026',
  total: 'RD$ 2,345.50',
  currency: 'dop',
  category: 'Alimentación',
});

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

const signedIn = (req, _res, next) => {
  req.userId = 'usuario-1';
  next();
};

function buildApp(client) {
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use(
    '/api/ai',
    createAiRouter(createAiService({ config, client }), { authenticate: signedIn })
  );
  return app;
}

describe('normalizeDate', () => {
  it('convierte DD/MM/AAAA y AAAA-MM-DD a formato ISO', () => {
    expect(normalizeDate('15/11/2026')).toBe('2026-11-15');
    expect(normalizeDate('2026-11-15')).toBe('2026-11-15');
    expect(normalizeDate('5-1-26')).toBe('2026-01-05');
  });

  it('devuelve null para fechas imposibles o vacías', () => {
    expect(normalizeDate('31/02/2026')).toBeNull();
    expect(normalizeDate('ayer')).toBeNull();
    expect(normalizeDate(null)).toBeNull();
  });
});

describe('normalizeAmount', () => {
  it('interpreta montos con símbolo y separadores de miles', () => {
    expect(normalizeAmount('RD$ 2,345.50')).toBe(2345.5);
    expect(normalizeAmount('1.234,50')).toBe(1234.5);
    expect(normalizeAmount('1,500')).toBe(1500);
    expect(normalizeAmount(899.99)).toBe(899.99);
  });

  it('rechaza valores negativos o sin números', () => {
    expect(normalizeAmount(-10)).toBeNull();
    expect(normalizeAmount('sin total')).toBeNull();
  });
});

describe('normalizeCurrency', () => {
  it('convierte símbolos locales a código ISO', () => {
    expect(normalizeCurrency('RD$')).toBe('DOP');
    expect(normalizeCurrency('us$')).toBe('USD');
    expect(normalizeCurrency('eur')).toBe('EUR');
  });

  it('usa DOP si la moneda no se reconoce', () => {
    expect(normalizeCurrency(null)).toBe('DOP');
    expect(normalizeCurrency('pesos')).toBe('DOP');
  });
});

describe('parseReceipt', () => {
  it('normaliza todos los campos del ticket', () => {
    expect(parseReceipt(receiptJson, DEFAULT_CATEGORIES)).toEqual({
      merchant: 'Supermercados La Sirena',
      date: '2026-11-15',
      amount: 2345.5,
      currency: 'DOP',
      category: 'Alimentación',
    });
  });

  it('usa valores por defecto si la respuesta no es válida', () => {
    expect(parseReceipt('ticket ilegible', DEFAULT_CATEGORIES)).toEqual({
      merchant: null,
      date: null,
      amount: null,
      currency: 'DOP',
      category: 'Otros',
    });
  });
});

describe('parseReceiptImage', () => {
  it('acepta PNG en base64 y data URL de JPEG', () => {
    expect(parseReceiptImage(PNG_BASE64).type).toBe('image/png');
    expect(parseReceiptImage(`data:image/jpeg;base64,${JPEG_BASE64}`).type).toBe('image/jpeg');
  });

  it('rechaza texto que no es una imagen', () => {
    const notImage = Buffer.from('hola mundo').toString('base64');
    expect(() => parseReceiptImage(notImage)).toThrow(/Formato no soportado/);
    expect(() => parseReceiptImage('no es base64!')).toThrow(/base64/);
    expect(() => parseReceiptImage('')).toThrow(/obligatoria/);
  });

  it('rechaza imágenes de más de 5 MB', () => {
    const big = Buffer.alloc(MAX_IMAGE_BYTES + 1);
    big.set([0xff, 0xd8, 0xff]);
    expect(() => parseReceiptImage(big.toString('base64'))).toThrow(/5 MB/);
  });
});

describe('aiService.readReceipt', () => {
  it('envía la imagen al modelo de visión', async () => {
    const client = chatClient(receiptJson);
    const service = createAiService({ config, client });

    const result = await service.readReceipt(PNG_BASE64);

    expect(result.model).toBe('qwen2.5vl:3b');
    expect(client.calls[0].model).toBe('qwen2.5vl:3b');
    expect(client.calls[0].messages[0].images).toEqual([PNG_BASE64]);
  });
});

describe('POST /api/ai/receipt', () => {
  it('responde 200 con los datos extraídos del ticket', async () => {
    const response = await request(buildApp(chatClient(receiptJson)))
      .post('/api/ai/receipt')
      .send({ image: `data:image/png;base64,${PNG_BASE64}` });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ merchant: 'Supermercados La Sirena', amount: 2345.5 });
  });

  it('responde 400 si falta la imagen', async () => {
    const response = await request(buildApp(chatClient(receiptJson)))
      .post('/api/ai/receipt')
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error.message).toMatch(/obligatoria/);
  });

  it('responde 503 si Ollama no está disponible', async () => {
    const offline = {
      chat: async () => {
        throw new Error('connect ECONNREFUSED');
      },
    };
    const response = await request(buildApp(offline))
      .post('/api/ai/receipt')
      .send({ image: PNG_BASE64 });

    expect(response.status).toBe(503);
  });
});
