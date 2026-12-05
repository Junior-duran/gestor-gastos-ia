const {
  AMOUNT_ERROR,
  buildResult,
  parseAmount,
  parsePositiveInt,
  trimmedString,
} = require('./common');

const MIN_YEAR = 2000;
const MAX_YEAR = 2100;
const BUDGET_FIELDS = ['amount', 'month', 'year', 'categoryId'];
const MONTH_ERROR = 'El mes debe ser un número entre 1 y 12';
const YEAR_ERROR = `El año debe estar entre ${MIN_YEAR} y ${MAX_YEAR}`;

function parseMonth(value) {
  const month = parsePositiveInt(value);
  return month && month <= 12 ? month : null;
}

function parseYear(value) {
  const year = parsePositiveInt(value);
  return year && year >= MIN_YEAR && year <= MAX_YEAR ? year : null;
}

const CHECKS = {
  amount: (raw) => ({ value: parseAmount(raw), error: AMOUNT_ERROR }),
  month: (raw) => ({ value: parseMonth(raw), error: MONTH_ERROR }),
  year: (raw) => ({ value: parseYear(raw), error: YEAR_ERROR }),
  categoryId: (raw) => ({
    value: trimmedString(raw) || null,
    error: 'La categoría es obligatoria',
  }),
};

// Con partial: true (edición) solo se validan los campos enviados.
function validateBudget(body = {}, { partial = false } = {}) {
  const fields = partial ? BUDGET_FIELDS.filter((f) => body[f] !== undefined) : BUDGET_FIELDS;
  if (fields.length === 0) {
    return buildResult({ body: 'Envía al menos un campo para actualizar' }, null);
  }

  const errors = {};
  const value = {};
  for (const field of fields) {
    const check = CHECKS[field](body[field]);
    if (check.value === null) {
      errors[field] = check.error;
    } else {
      value[field] = check.value;
    }
  }
  return buildResult(errors, value);
}

function validateBudgetFilters(query = {}) {
  const errors = {};
  const value = {};
  if (query.month !== undefined) {
    value.month = parseMonth(query.month);
    if (!value.month) errors.month = MONTH_ERROR;
  }
  if (query.year !== undefined) {
    value.year = parseYear(query.year);
    if (!value.year) errors.year = YEAR_ERROR;
  }
  return buildResult(errors, value);
}

module.exports = {
  MONTH_ERROR,
  YEAR_ERROR,
  parseMonth,
  parseYear,
  validateBudget,
  validateBudgetFilters,
};
