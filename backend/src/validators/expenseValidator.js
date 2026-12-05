const { buildResult, parseDate, parsePositiveInt, trimmedString } = require('./common');

const MAX_AMOUNT = 9999999999.99; // Decimal(12, 2)
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;
const MAX_DESCRIPTION_LENGTH = 255;
const MAX_MERCHANT_LENGTH = 120;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;
const EXPENSE_FIELDS = ['amount', 'description', 'merchant', 'date', 'categoryId'];

function parseAmount(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  const text = String(value).trim();
  if (!AMOUNT_PATTERN.test(text)) return null;
  const amount = Number(text);
  return amount > 0 && amount <= MAX_AMOUNT ? amount : null;
}

function checkAmount(body, errors, value) {
  const amount = parseAmount(body.amount);
  if (amount === null) {
    errors.amount = 'El monto debe ser mayor que 0 y tener como máximo 2 decimales';
  } else {
    value.amount = amount;
  }
}

function checkDescription(body, errors, value) {
  const description = trimmedString(body.description);
  if (!description) {
    errors.description = 'La descripción es obligatoria';
  } else if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `La descripción no puede superar ${MAX_DESCRIPTION_LENGTH} caracteres`;
  } else {
    value.description = description;
  }
}

function checkMerchant(body, errors, value) {
  if (body.merchant === null) {
    value.merchant = null;
  } else if (typeof body.merchant !== 'string') {
    errors.merchant = 'El comercio debe ser texto';
  } else if (body.merchant.trim().length > MAX_MERCHANT_LENGTH) {
    errors.merchant = `El comercio no puede superar ${MAX_MERCHANT_LENGTH} caracteres`;
  } else {
    value.merchant = body.merchant.trim() || null;
  }
}

function checkDate(body, errors, value) {
  const date = parseDate(body.date);
  if (!date) {
    errors.date = 'La fecha no es válida (usa el formato AAAA-MM-DD)';
  } else {
    value.date = date;
  }
}

function checkCategoryId(body, errors, value) {
  const categoryId = trimmedString(body.categoryId);
  if (!categoryId) {
    errors.categoryId = 'La categoría es obligatoria';
  } else {
    value.categoryId = categoryId;
  }
}

// Con partial: true (edición) solo se validan los campos enviados.
function validateExpense(body = {}, { partial = false } = {}) {
  const sent = (field) => body[field] !== undefined;
  if (partial && !EXPENSE_FIELDS.some(sent)) {
    return buildResult({ body: 'Envía al menos un campo para actualizar' }, null);
  }

  const errors = {};
  const value = {};
  if (!partial || sent('amount')) checkAmount(body, errors, value);
  if (!partial || sent('description')) checkDescription(body, errors, value);
  if (sent('merchant')) checkMerchant(body, errors, value);
  if (sent('date')) checkDate(body, errors, value);
  if (!partial || sent('categoryId')) checkCategoryId(body, errors, value);

  return buildResult(errors, value);
}

function validateExpenseFilters(query = {}) {
  const errors = {};
  const value = { page: 1, limit: DEFAULT_PAGE_SIZE };

  if (query.from !== undefined) {
    value.from = parseDate(String(query.from));
    if (!value.from) errors.from = 'La fecha inicial no es válida';
  }
  if (query.to !== undefined) {
    value.to = parseDate(String(query.to), { endOfDay: true });
    if (!value.to) errors.to = 'La fecha final no es válida';
  }
  if (value.from && value.to && value.from > value.to) {
    errors.to = 'La fecha final debe ser igual o posterior a la inicial';
  }
  if (query.categoryId !== undefined) {
    value.categoryId = trimmedString(query.categoryId);
    if (!value.categoryId) errors.categoryId = 'La categoría no es válida';
  }
  if (query.page !== undefined) {
    value.page = parsePositiveInt(query.page);
    if (!value.page) errors.page = 'La página debe ser un número entero mayor que 0';
  }
  if (query.limit !== undefined) {
    value.limit = parsePositiveInt(query.limit);
    if (!value.limit || value.limit > MAX_PAGE_SIZE) {
      errors.limit = `El límite debe estar entre 1 y ${MAX_PAGE_SIZE}`;
    }
  }

  return buildResult(errors, value);
}

module.exports = { validateExpense, validateExpenseFilters };
