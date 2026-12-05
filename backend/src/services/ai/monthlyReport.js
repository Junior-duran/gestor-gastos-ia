const { monthRange, previousMonth, buildMonthlyStats, buildAlerts } = require('./spendingStats');
const { buildSummaryText } = require('./monthlySummary');

const EMPTY_MONTH_SUMMARY = 'No hay gastos registrados en este mes.';
const AI_FAILURES = [503, 504];

function findExpenses(prisma, userId, range) {
  return prisma.expense.findMany({
    where: { userId, date: range },
    select: { amount: true, categoryId: true },
  });
}

function saveResult(prisma, userId, type, period, response) {
  return prisma.aiRecommendation.create({
    data: { type, prompt: period, response: JSON.stringify(response), userId },
  });
}

// prisma se carga al usarse para que las pruebas no necesiten el cliente generado.
function createMonthlyReport({ aiService, prisma } = {}) {
  const db = () => prisma || require('../../config/prisma');

  async function generate(userId, { month, year }) {
    const client = db();
    const previous = previousMonth(year, month);

    const [expenses, previousExpenses, budgets, categories] = await Promise.all([
      findExpenses(client, userId, monthRange(year, month)),
      findExpenses(client, userId, monthRange(previous.year, previous.month)),
      client.budget.findMany({
        where: { userId, month, year },
        select: { amount: true, categoryId: true },
      }),
      client.category.findMany({ select: { id: true, name: true } }),
    ]);

    const stats = buildMonthlyStats({ expenses, budgets, categories, previousExpenses });
    const alerts = buildAlerts(stats.categories);
    const period = `${year}-${String(month).padStart(2, '0')}`;

    const summary =
      stats.count > 0 ? buildSummaryText(stats, { month, year }) : EMPTY_MONTH_SUMMARY;
    let ai = { recommendations: [], model: null };
    if (stats.count > 0) {
      try {
        ai = await aiService.recommendSavings(stats, { month, year });
      } catch (error) {
        if (!AI_FAILURES.includes(error.status)) throw error;
        // Sin respuesta de Ollama se devuelven igual el resumen, las cifras y las alertas.
        ai = { recommendations: [], model: null, aiError: error.message };
      }
    }

    if (ai.model) {
      await saveResult(client, userId, 'monthly_summary', period, {
        total: stats.total,
        summary,
        recommendations: ai.recommendations,
      });
    }
    if (alerts.length > 0) {
      await saveResult(client, userId, 'alert', period, alerts);
    }

    return { month, year, ...stats, alerts, summary, ...ai };
  }

  return { generate };
}

module.exports = { createMonthlyReport, EMPTY_MONTH_SUMMARY };
