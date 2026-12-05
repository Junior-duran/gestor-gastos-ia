const WARNING_THRESHOLD = 80;
const EXCEEDED_THRESHOLD = 100;

// Se suma en centavos enteros para evitar errores de coma flotante.
function toCents(amount) {
  return Math.round(Number(amount) * 100);
}

function fromCents(cents) {
  return cents / 100;
}

function formatMoney(amount) {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function monthRange(year, month) {
  return { gte: new Date(Date.UTC(year, month - 1, 1)), lt: new Date(Date.UTC(year, month, 1)) };
}

function previousMonth(year, month) {
  return month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
}

function sumCents(expenses) {
  return expenses.reduce((total, expense) => total + toCents(expense.amount), 0);
}

function buildMonthlyStats({ expenses, budgets, categories, previousExpenses = [] }) {
  const names = new Map(categories.map((category) => [category.id, category.name]));
  const rows = new Map();

  function rowFor(categoryId) {
    if (!rows.has(categoryId)) {
      rows.set(categoryId, {
        category: names.get(categoryId) || 'Sin categoría',
        spentCents: 0,
        count: 0,
        budgetCents: null,
      });
    }
    return rows.get(categoryId);
  }

  for (const expense of expenses) {
    const row = rowFor(expense.categoryId);
    row.spentCents += toCents(expense.amount);
    row.count += 1;
  }
  for (const budget of budgets) {
    rowFor(budget.categoryId).budgetCents = toCents(budget.amount);
  }

  const byCategory = [...rows.values()]
    .map((row) => ({
      category: row.category,
      spent: fromCents(row.spentCents),
      count: row.count,
      budget: row.budgetCents === null ? null : fromCents(row.budgetCents),
      percentage: row.budgetCents
        ? Math.round((row.spentCents / row.budgetCents) * 1000) / 10
        : null,
    }))
    .sort((a, b) => b.spent - a.spent);

  return {
    total: fromCents(sumCents(expenses)),
    previousTotal: fromCents(sumCents(previousExpenses)),
    count: expenses.length,
    categories: byCategory,
  };
}

function alertMessage(row, level) {
  const amounts = `RD$ ${formatMoney(row.spent)} de RD$ ${formatMoney(row.budget)}`;
  return level === 'exceeded'
    ? `Superaste el presupuesto de ${row.category}: ${amounts} (${row.percentage} %).`
    : `Llevas el ${row.percentage} % del presupuesto de ${row.category}: ${amounts}.`;
}

function buildAlerts(categories) {
  return categories
    .filter((row) => row.percentage !== null && row.percentage >= WARNING_THRESHOLD)
    .sort((a, b) => b.percentage - a.percentage)
    .map((row) => {
      const level = row.percentage >= EXCEEDED_THRESHOLD ? 'exceeded' : 'warning';
      return {
        category: row.category,
        level,
        percentage: row.percentage,
        spent: row.spent,
        budget: row.budget,
        message: alertMessage(row, level),
      };
    });
}

module.exports = {
  WARNING_THRESHOLD,
  EXCEEDED_THRESHOLD,
  formatMoney,
  monthRange,
  previousMonth,
  buildMonthlyStats,
  buildAlerts,
};
