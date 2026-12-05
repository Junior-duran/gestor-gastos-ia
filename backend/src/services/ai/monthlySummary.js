const { formatMoney, WARNING_THRESHOLD, EXCEEDED_THRESHOLD } = require('./spendingStats');

const MONTH_NAMES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const MAX_RECOMMENDATIONS = 3;

// Las diferencias van ya calculadas porque los modelos pequeños suelen equivocarse con las cuentas.
function budgetStatus(row) {
  const difference = formatMoney(Math.abs(row.budget - row.spent));
  if (row.percentage >= EXCEEDED_THRESHOLD) return `presupuesto superado por RD$ ${difference}`;
  if (row.percentage >= WARNING_THRESHOLD) return `cerca del límite, quedan RD$ ${difference}`;
  return `dentro del presupuesto, quedan RD$ ${difference}`;
}

function describeRow(row) {
  const spent = `${row.category}: RD$ ${formatMoney(row.spent)} en ${row.count} gasto(s)`;
  if (row.budget === null) return `- ${spent}, sin presupuesto`;
  return (
    `- ${spent}, presupuesto RD$ ${formatMoney(row.budget)}, ` +
    `${row.percentage} % usado (${budgetStatus(row)})`
  );
}

function describeComparison({ total, previousTotal }) {
  if (previousTotal === 0) return 'No hay gastos del mes anterior para comparar.';
  const change = Math.round(((total - previousTotal) / previousTotal) * 100);
  if (change === 0) return 'Gastaste lo mismo que el mes anterior.';
  return `Gastaste un ${Math.abs(change)} % ${change > 0 ? 'más' : 'menos'} que el mes anterior.`;
}

function buildSummaryMessages(stats, { month, year }) {
  const count = Math.min(MAX_RECOMMENDATIONS, stats.categories.length);
  const lines = [
    `Gastos de ${MONTH_NAMES[month - 1]} de ${year}:`,
    ...stats.categories.map(describeRow),
    `Total del mes: RD$ ${formatMoney(stats.total)}.`,
    describeComparison(stats),
    '',
    `Escribe un resumen del mes en 2 frases como máximo y ${count} recomendación(es) de ahorro, ` +
      'cada una sobre una categoría distinta y con una acción concreta. ' +
      'Copia las cifras tal como aparecen arriba; no hagas cálculos ni inventes montos.',
  ];

  return [
    {
      role: 'system',
      content:
        'Eres un asesor de finanzas personales. Hablas al usuario de tú, en español, ' +
        'con frases cortas y claras.',
    },
    { role: 'user', content: lines.join('\n') },
  ];
}

const summarySchema = {
  type: 'object',
  properties: {
    summary: { type: 'string', maxLength: 300 },
    recommendations: {
      type: 'array',
      items: { type: 'string', maxLength: 200 },
      maxItems: MAX_RECOMMENDATIONS,
    },
  },
  required: ['summary', 'recommendations'],
};

function parseSummary(content) {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    data = {};
  }

  const summary =
    typeof data.summary === 'string' && data.summary.trim() ? data.summary.trim() : null;
  const recommendations = Array.isArray(data.recommendations)
    ? data.recommendations
        .filter((item) => typeof item === 'string' && item.trim())
        .map((item) => item.trim())
        .slice(0, MAX_RECOMMENDATIONS)
    : [];

  return { summary, recommendations };
}

module.exports = { buildSummaryMessages, summarySchema, parseSummary };
