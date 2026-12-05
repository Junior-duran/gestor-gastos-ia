export const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const currencyFormatter = new Intl.NumberFormat('es-DO', {
  style: 'currency',
  currency: 'DOP',
  minimumFractionDigits: 2,
});

// Las fechas de los gastos se guardan en UTC: se muestran en UTC para no correr el día.
const dateFormatter = new Intl.DateTimeFormat('es-DO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const pad = (value) => String(value).padStart(2, '0');

export function formatMoney(value) {
  return currencyFormatter.format(Number(value) || 0);
}

const compactFormatter = new Intl.NumberFormat('es-DO', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

// Para ejes de gráficos: 12500 -> "12.5 mil".
export function formatCompact(value) {
  return compactFormatter.format(Number(value) || 0);
}

export function formatDate(isoDate) {
  return dateFormatter.format(new Date(isoDate));
}

// "AAAA-MM-DD" a partir de una fecha ISO guardada en UTC.
export function toDateInput(isoDate) {
  return new Date(isoDate).toISOString().slice(0, 10);
}

// Hoy en la zona horaria del usuario, en formato "AAAA-MM-DD".
export function todayInput() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function currentPeriod() {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}
