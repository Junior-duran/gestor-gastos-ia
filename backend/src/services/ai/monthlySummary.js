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

function changeFromPrevious({ total, previousTotal }) {
  if (previousTotal === 0) return null;
  return Math.round(((total - previousTotal) / previousTotal) * 100);
}

function describeComparison(stats) {
  const change = changeFromPrevious(stats);
  if (change === null) return 'No hay gastos del mes anterior para comparar.';
  const previous = `El mes anterior gastaste RD$ ${formatMoney(stats.previousTotal)}`;
  if (change === 0) return `${previous}, lo mismo que este mes.`;
  return `${previous}; este mes gastaste un ${Math.abs(change)} % ${change > 0 ? 'más' : 'menos'}.`;
}

function worstBudget(categories) {
  return categories
    .filter((row) => row.percentage !== null)
    .reduce((worst, row) => (!worst || row.percentage > worst.percentage ? row : worst), null);
}

function describeWorstBudget(categories) {
  const worst = worstBudget(categories);
  if (!worst) return 'No definiste presupuestos para este mes.';
  if (worst.percentage >= EXCEEDED_THRESHOLD) {
    return `Superaste el presupuesto de ${worst.category} (${worst.percentage} % usado).`;
  }
  if (worst.percentage >= WARNING_THRESHOLD) {
    return `${worst.category} está cerca de su límite (${worst.percentage} % usado).`;
  }
  return `Vas bien con tus presupuestos; el más usado es ${worst.category} (${worst.percentage} %).`;
}

// El resumen se arma en el código para que las cifras sean siempre exactas;
// la IA se encarga de las recomendaciones de ahorro.
function buildSummaryText(stats, { month, year }) {
  const change = changeFromPrevious(stats);
  let comparison = '';
  if (change !== null) {
    const previous = `RD$ ${formatMoney(stats.previousTotal)}`;
    comparison =
      change === 0
        ? `, lo mismo que el mes anterior (${previous})`
        : `, un ${Math.abs(change)} % ${change > 0 ? 'más' : 'menos'} que el mes anterior (${previous})`;
  }
  return (
    `En ${MONTH_NAMES[month - 1]} de ${year} gastaste RD$ ${formatMoney(stats.total)} ` +
    `en ${stats.count} gasto(s)${comparison}. ${describeWorstBudget(stats.categories)}`
  );
}

function recommendationCount(stats) {
  return Math.min(MAX_RECOMMENDATIONS, stats.categories.length);
}

// Primero las categorías con más presupuesto usado y después las de mayor gasto.
function focusCategories(stats) {
  const byPercentage = stats.categories
    .filter((row) => row.percentage !== null)
    .sort((a, b) => b.percentage - a.percentage);
  const rest = stats.categories.filter((row) => row.percentage === null);
  return [...byPercentage, ...rest].slice(0, recommendationCount(stats)).map((row) => row.category);
}

function buildRecommendationMessages(stats, { month, year }) {
  const focus = focusCategories(stats);
  const lines = [
    `Gastos de ${MONTH_NAMES[month - 1]} de ${year}:`,
    ...stats.categories.map(describeRow),
    `Total del mes: RD$ ${formatMoney(stats.total)}.`,
    describeComparison(stats),
    '',
    `Escribe una recomendación de ahorro para cada una de estas categorías, en este orden: ` +
      `${focus.join(', ')}. Cada una debe proponer una acción concreta para gastar menos ` +
      '(no subir el presupuesto), en una sola frase de máximo 25 palabras. ' +
      'No escribas montos ni porcentajes: las cifras ya se muestran aparte.',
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

function recommendationSchema(stats) {
  const count = recommendationCount(stats);
  return {
    type: 'object',
    properties: {
      recommendations: {
        type: 'array',
        items: { type: 'string', maxLength: 250 },
        minItems: count,
        maxItems: count,
      },
    },
    required: ['recommendations'],
  };
}

const AMOUNT_PATTERN = /RD\$\s?(\d[\d,]*(?:\.\d+)?)/g;

function amountsIn(text) {
  return [...text.matchAll(AMOUNT_PATTERN)].map((match) => Number(match[1].replace(/,/g, '')));
}

// El modelo a veces inventa montos; se descartan las recomendaciones con cifras que no estaban en los datos.
function parseRecommendations(content, prompt = '') {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    data = {};
  }

  const known = new Set(amountsIn(prompt));
  const items = Array.isArray(data.recommendations) ? data.recommendations : [];
  return items
    .filter((item) => typeof item === 'string' && item.trim())
    .map((item) => item.trim())
    .filter((item) => /^\p{L}/u.test(item))
    .filter((item) => amountsIn(item).every((amount) => known.has(amount)))
    .slice(0, MAX_RECOMMENDATIONS);
}

module.exports = {
  buildSummaryText,
  buildRecommendationMessages,
  recommendationSchema,
  parseRecommendations,
};
