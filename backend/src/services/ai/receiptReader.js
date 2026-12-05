const { FALLBACK_CATEGORY, matchCategory, describeCategory } = require('./categories');

const DEFAULT_CURRENCY = 'DOP';

const CURRENCY_ALIASES = {
  RD$: 'DOP',
  RD: 'DOP',
  $RD: 'DOP',
  DOP: 'DOP',
  US$: 'USD',
  USD: 'USD',
  EUR: 'EUR',
  '€': 'EUR',
};

function normalizeCurrency(value) {
  if (typeof value !== 'string') return DEFAULT_CURRENCY;
  const code = value.replace(/\s/g, '').toUpperCase();
  return CURRENCY_ALIASES[code] || (/^[A-Z]{3}$/.test(code) ? code : DEFAULT_CURRENCY);
}

function buildReceiptMessages(base64, categories) {
  return [
    {
      role: 'user',
      content:
        'Lee este ticket o factura de compra y extrae: el nombre del comercio, la fecha de la compra ' +
        '(formato AAAA-MM-DD), el monto TOTAL pagado (incluyendo ITBIS, sin el símbolo de moneda), ' +
        'la moneda (código ISO, por ejemplo DOP o USD) y la categoría del gasto entre: ' +
        `${categories.map(describeCategory).join('; ')}. ` +
        'Si un dato no se ve en la imagen, usa null. Responde solo con JSON.',
      images: [base64],
    },
  ];
}

function receiptSchema(categories) {
  return {
    type: 'object',
    properties: {
      merchant: { type: ['string', 'null'] },
      date: { type: ['string', 'null'] },
      total: { type: ['number', 'string', 'null'] },
      currency: { type: ['string', 'null'] },
      category: { type: 'string', enum: categories },
    },
    required: ['merchant', 'date', 'total', 'currency', 'category'],
  };
}

function isValidDate(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

// En los tickets locales la fecha suele venir como DD/MM/AAAA.
function normalizeDate(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();

  let match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  let parts = match && [Number(match[1]), Number(match[2]), Number(match[3])];

  if (!parts) {
    match = text.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
    if (match) {
      const year = Number(match[3]) < 100 ? 2000 + Number(match[3]) : Number(match[3]);
      parts = [year, Number(match[2]), Number(match[1])];
    }
  }

  if (!parts || !isValidDate(...parts)) return null;
  const [year, month, day] = parts;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function normalizeAmount(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
  if (typeof value !== 'string') return null;

  const digits = value.replace(/[^\d.,]/g, '');
  if (!digits) return null;

  // "1,234.50" -> 1234.50 ; "1.234,50" -> 1234.50 ; "1234,50" -> 1234.50
  const lastSeparator = Math.max(digits.lastIndexOf('.'), digits.lastIndexOf(','));
  const hasDecimals = lastSeparator !== -1 && digits.length - lastSeparator - 1 <= 2;
  const integer = hasDecimals ? digits.slice(0, lastSeparator) : digits;
  const decimals = hasDecimals ? digits.slice(lastSeparator + 1) : '';

  const amount = Number(`${integer.replace(/[.,]/g, '')}.${decimals || '0'}`);
  return Number.isFinite(amount) ? amount : null;
}

function normalizeText(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function parseReceipt(content, categories) {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    data = {};
  }

  return {
    merchant: normalizeText(data.merchant),
    date: normalizeDate(data.date),
    amount: normalizeAmount(data.total),
    currency: normalizeCurrency(data.currency),
    category: matchCategory(data.category, categories) || FALLBACK_CATEGORY,
  };
}

module.exports = {
  buildReceiptMessages,
  receiptSchema,
  parseReceipt,
  normalizeDate,
  normalizeAmount,
  normalizeCurrency,
};
