const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const POSITIVE_INT_PATTERN = /^\d+$/;
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;
const MAX_AMOUNT = 9999999999.99; // Decimal(12, 2)
const AMOUNT_ERROR = 'El monto debe ser mayor que 0 y tener como máximo 2 decimales';

// Monto positivo con hasta 2 decimales, como número o texto. Devuelve null si no es válido.
function parseAmount(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  const text = String(value).trim();
  if (!AMOUNT_PATTERN.test(text)) return null;
  const amount = Number(text);
  return amount > 0 && amount <= MAX_AMOUNT ? amount : null;
}

// Devuelve { errors, value }: errors es null si no hubo errores; value es null si los hubo.
function buildResult(errors, value) {
  return Object.keys(errors).length > 0 ? { errors, value: null } : { errors: null, value };
}

// Acepta "AAAA-MM-DD" (interpretada en UTC) o una fecha ISO completa.
// Con endOfDay, una fecha sin hora se toma hasta el último milisegundo del día.
function parseDate(value, { endOfDay = false } = {}) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const text = value.trim();

  if (DATE_ONLY_PATTERN.test(text)) {
    const time = endOfDay ? '23:59:59.999' : '00:00:00.000';
    const date = new Date(`${text}T${time}Z`);
    const isRealDay = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
    return isRealDay ? date : null;
  }

  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parsePositiveInt(value) {
  const text = String(value).trim();
  if (!POSITIVE_INT_PATTERN.test(text)) return null;
  const number = Number(text);
  return number > 0 ? number : null;
}

function trimmedString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

module.exports = {
  AMOUNT_ERROR,
  buildResult,
  parseAmount,
  parseDate,
  parsePositiveInt,
  trimmedString,
};
