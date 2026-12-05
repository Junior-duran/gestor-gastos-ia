import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import aiServiceModule from '../src/services/ai/aiService.js';
import spendingStatsModule from '../src/services/ai/spendingStats.js';
import monthlySummaryModule from '../src/services/ai/monthlySummary.js';
import monthlyReportModule from '../src/services/ai/monthlyReport.js';
import aiRoutesModule from '../src/routes/aiRoutes.js';

const { createAiService } = aiServiceModule;
const { buildMonthlyStats, buildAlerts, monthRange, previousMonth } = spendingStatsModule;
const { buildSummaryText, buildRecommendationMessages, parseRecommendations } =
  monthlySummaryModule;
const { createMonthlyReport, EMPTY_MONTH_SUMMARY } = monthlyReportModule;
const { createAiRouter, parsePeriod } = aiRoutesModule;

const config = {
  provider: 'ollama',
  baseUrl: 'http://ollama-prueba:11434',
  textModel: 'llama3.2',
  visionModel: 'qwen2.5vl:3b',
};

const USER_ID = 'usuario-1';

const categories = [
  { id: 'c-ali', name: 'Alimentación' },
  { id: 'c-tra', name: 'Transporte' },
  { id: 'c-ent', name: 'Entretenimiento' },
];

const expenses = [
  { amount: '3000.00', categoryId: 'c-ali', date: new Date('2026-11-03') },
  { amount: '2500.50', categoryId: 'c-ali', date: new Date('2026-11-18') },
  { amount: '1700.00', categoryId: 'c-tra', date: new Date('2026-11-10') },
  { amount: '800.00', categoryId: 'c-ent', date: new Date('2026-11-21') },
  { amount: '4000.00', categoryId: 'c-ali', date: new Date('2026-10-15') },
];

const budgets = [
  { amount: '5000.00', categoryId: 'c-ali', month: 11, year: 2026 },
  { amount: '2000.00', categoryId: 'c-tra', month: 11, year: 2026 },
];

const summaryJson = JSON.stringify({
  recommendations: ['Planifica las compras del supermercado.', 'Usa transporte compartido.'],
});

function fakePrisma() {
  const saved = [];
  const inRange = (date, range) => date >= range.gte && date < range.lt;
  return {
    saved,
    expense: {
      findMany: async ({ where }) => expenses.filter((e) => inRange(e.date, where.date)),
    },
    budget: {
      findMany: async ({ where }) =>
        budgets.filter((b) => b.month === where.month && b.year === where.year),
    },
    category: { findMany: async () => categories },
    aiRecommendation: {
      create: async ({ data }) => {
        saved.push(data);
        return data;
      },
    },
  };
}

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

function buildApp({
  client = chatClient(summaryJson),
  prisma = fakePrisma(),
  userId = USER_ID,
} = {}) {
  const aiService = createAiService({ config, client });
  const options = { monthlyReport: createMonthlyReport({ aiService, prisma }) };
  if (userId) {
    options.authenticate = (req, _res, next) => {
      req.userId = userId;
      next();
    };
  }
  const app = express();
  app.use('/api/ai', createAiRouter(aiService, options));
  return app;
}

describe('spendingStats', () => {
  it('calcula totales por categoría y porcentaje del presupuesto', () => {
    const november = expenses.filter((e) => e.date.getUTCMonth() === 10);
    const stats = buildMonthlyStats({ expenses: november, budgets, categories });

    expect(stats.total).toBe(8000.5);
    expect(stats.count).toBe(4);
    expect(stats.categories[0]).toEqual({
      category: 'Alimentación',
      spent: 5500.5,
      count: 2,
      budget: 5000,
      percentage: 110,
    });
    expect(stats.categories.find((c) => c.category === 'Entretenimiento').budget).toBeNull();
  });

  it('genera alertas al 80 % y al 100 % del presupuesto', () => {
    const alerts = buildAlerts([
      { category: 'Alimentación', spent: 5500.5, budget: 5000, percentage: 110 },
      { category: 'Transporte', spent: 1700, budget: 2000, percentage: 85 },
      { category: 'Salud', spent: 500, budget: 2000, percentage: 25 },
      { category: 'Otros', spent: 300, budget: null, percentage: null },
    ]);

    expect(alerts.map((a) => [a.category, a.level])).toEqual([
      ['Alimentación', 'exceeded'],
      ['Transporte', 'warning'],
    ]);
    expect(alerts[0].message).toContain('RD$ 5,500.50 de RD$ 5,000.00');
  });

  it('calcula el rango y el mes anterior, incluso en enero', () => {
    expect(monthRange(2026, 12).lt.toISOString()).toBe('2027-01-01T00:00:00.000Z');
    expect(previousMonth(2026, 1)).toEqual({ year: 2025, month: 12 });
  });
});

describe('monthlySummary', () => {
  const november = () => buildMonthlyStats({ expenses: expenses.slice(0, 4), budgets, categories });

  it('arma el resumen con las cifras exactas', () => {
    const stats = buildMonthlyStats({
      expenses: expenses.slice(0, 4),
      budgets,
      categories,
      previousExpenses: expenses.slice(4),
    });

    expect(buildSummaryText(stats, { month: 11, year: 2026 })).toBe(
      'En noviembre de 2026 gastaste RD$ 8,000.50 en 4 gasto(s), un 100 % más que el mes ' +
        'anterior (RD$ 4,000.00). Superaste el presupuesto de Alimentación (110 % usado).'
    );
  });

  it('describe el resumen sin mes anterior ni presupuestos', () => {
    const stats = buildMonthlyStats({ expenses: expenses.slice(3, 4), budgets: [], categories });
    expect(buildSummaryText(stats, { month: 11, year: 2026 })).toBe(
      'En noviembre de 2026 gastaste RD$ 800.00 en 1 gasto(s). ' +
        'No definiste presupuestos para este mes.'
    );
  });

  it('pide una recomendación por categoría, empezando por la más ajustada', () => {
    const [, user] = buildRecommendationMessages(november(), { month: 11, year: 2026 });

    expect(user.content).toContain('noviembre de 2026');
    expect(user.content).toContain('Entretenimiento: RD$ 800.00 en 1 gasto(s), sin presupuesto');
    expect(user.content).toContain('presupuesto superado por RD$ 500.50');
    expect(user.content).toContain('cerca del límite, quedan RD$ 300.00');
    expect(user.content).toContain('en este orden: Alimentación, Transporte, Entretenimiento.');
  });

  it('descarta recomendaciones vacías, cortadas o con montos inventados', () => {
    const prompt = 'Alimentación: RD$ 5,500.50';
    const content = JSON.stringify({
      recommendations: [
        'Planifica tus compras.',
        '',
        '. y también cocina en casa.',
        'Ahorra RD$ 9,999.00 al mes.',
        'No pases de RD$ 5,500.50.',
      ],
    });

    expect(parseRecommendations(content, prompt)).toEqual([
      'Planifica tus compras.',
      'No pases de RD$ 5,500.50.',
    ]);
    expect(parseRecommendations('texto libre')).toEqual([]);
  });
});

describe('parsePeriod', () => {
  it('usa el mes actual si no se indica y valida los rangos', () => {
    expect(parsePeriod({}, new Date('2026-12-05'))).toEqual({ month: 12, year: 2026 });
    expect(parsePeriod({ month: '13', year: '2026' }).error).toMatch(/mes/);
    expect(parsePeriod({ month: '5', year: 'abc' }).error).toMatch(/año/);
  });
});

describe('GET /api/ai/summary', () => {
  it('devuelve cifras, alertas y resumen, y guarda los resultados', async () => {
    const prisma = fakePrisma();
    const response = await request(buildApp({ prisma })).get('/api/ai/summary?month=11&year=2026');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      month: 11,
      year: 2026,
      total: 8000.5,
      previousTotal: 4000,
      model: 'llama3.2',
    });
    expect(response.body.alerts).toHaveLength(2);
    expect(response.body.recommendations).toHaveLength(2);
    expect(prisma.saved.map((s) => [s.type, s.prompt, s.userId])).toEqual([
      ['monthly_summary', '2026-11', USER_ID],
      ['alert', '2026-11', USER_ID],
    ]);
  });

  it('no llama a la IA si el mes no tiene gastos', async () => {
    const client = chatClient(summaryJson);
    const response = await request(buildApp({ client })).get('/api/ai/summary?month=3&year=2026');

    expect(response.status).toBe(200);
    expect(response.body.summary).toBe(EMPTY_MONTH_SUMMARY);
    expect(client.calls).toHaveLength(0);
  });

  it('devuelve resumen, cifras y alertas aunque Ollama no esté disponible', async () => {
    const prisma = fakePrisma();
    const response = await request(buildApp({ client: offlineClient, prisma })).get(
      '/api/ai/summary?month=11&year=2026'
    );

    expect(response.status).toBe(200);
    expect(response.body.summary).toMatch(/^En noviembre de 2026 gastaste RD\$ 8,000.50/);
    expect(response.body.recommendations).toEqual([]);
    expect(response.body.aiError).toMatch(/Ollama/);
    expect(response.body.alerts).toHaveLength(2);
    expect(prisma.saved.map((s) => s.type)).toEqual(['alert']);
  });

  it('responde 400 con un mes inválido', async () => {
    const response = await request(buildApp()).get('/api/ai/summary?month=0&year=2026');
    expect(response.status).toBe(400);
  });

  it('responde 401 si no hay usuario autenticado', async () => {
    const response = await request(buildApp({ userId: null })).get('/api/ai/summary');
    expect(response.status).toBe(401);
  });
});
