const { getPrisma } = require('../utils/db');
const { HttpError } = require('../utils/httpError');
const { toCents, fromCents } = require('../utils/money');
const { validateMonthQuery, validateYearQuery } = require('../validators/reportValidator');
const { toCategoryResponse } = require('./categoryController');

const MONTHS_IN_YEAR = 12;

// Rangos en UTC, igual que se guardan las fechas de los gastos.
function yearRange(year) {
  return { gte: new Date(Date.UTC(year, 0, 1)), lte: new Date(Date.UTC(year + 1, 0, 1) - 1) };
}

function monthRange(year, month) {
  return {
    gte: new Date(Date.UTC(year, month - 1, 1)),
    lte: new Date(Date.UTC(year, month, 1) - 1),
  };
}

function findUserExpenses(prisma, userId, date) {
  return prisma.expense.findMany({
    where: { userId, date },
    select: { amount: true, date: true, categoryId: true },
  });
}

function parseQuery(validate, query) {
  const { errors, value } = validate(query);
  if (errors) {
    throw new HttpError(400, 'Parámetros del reporte inválidos', errors);
  }
  return value;
}

// Total en centavos y cantidad de gastos por categoría.
function groupByCategory(expenses) {
  const groups = new Map();
  for (const expense of expenses) {
    const group = groups.get(expense.categoryId) || { cents: 0, count: 0 };
    group.cents += toCents(expense.amount);
    group.count += 1;
    groups.set(expense.categoryId, group);
  }
  return groups;
}

async function monthly(req, res) {
  const { year } = parseQuery(validateYearQuery, req.query);
  const expenses = await findUserExpenses(getPrisma(req), req.userId, yearRange(year));

  const centsByMonth = new Array(MONTHS_IN_YEAR).fill(0);
  for (const expense of expenses) {
    centsByMonth[new Date(expense.date).getUTCMonth()] += toCents(expense.amount);
  }
  const totalCents = centsByMonth.reduce((sum, cents) => sum + cents, 0);

  res.status(200).json({
    year,
    months: centsByMonth.map((cents, index) => ({ month: index + 1, total: fromCents(cents) })),
    total: fromCents(totalCents),
  });
}

async function byCategory(req, res) {
  const { month, year } = parseQuery(validateMonthQuery, req.query);
  const prisma = getPrisma(req);
  const [expenses, categories] = await Promise.all([
    findUserExpenses(prisma, req.userId, monthRange(year, month)),
    prisma.category.findMany(),
  ]);

  const groups = groupByCategory(expenses);
  const rows = categories
    .filter((category) => groups.has(category.id))
    .map((category) => ({ category, ...groups.get(category.id) }))
    .sort((a, b) => b.cents - a.cents);
  const totalCents = rows.reduce((sum, row) => sum + row.cents, 0);

  res.status(200).json({
    month,
    year,
    categories: rows.map((row) => ({
      ...toCategoryResponse(row.category),
      total: fromCents(row.cents),
      count: row.count,
    })),
    total: fromCents(totalCents),
  });
}

function toBudgetStatus(budget, spentCents) {
  const budgetCents = toCents(budget.amount);
  const percentage = budgetCents > 0 ? Math.round((spentCents / budgetCents) * 1000) / 10 : 0;
  return {
    budgetId: budget.id,
    category: toCategoryResponse(budget.category),
    budget: fromCents(budgetCents),
    spent: fromCents(spentCents),
    remaining: fromCents(budgetCents - spentCents),
    percentage,
    exceeded: spentCents > budgetCents,
  };
}

async function budgetStatus(req, res) {
  const { month, year } = parseQuery(validateMonthQuery, req.query);
  const prisma = getPrisma(req);
  const [budgets, expenses] = await Promise.all([
    prisma.budget.findMany({
      where: { userId: req.userId, month, year },
      include: { category: true },
    }),
    findUserExpenses(prisma, req.userId, monthRange(year, month)),
  ]);

  const groups = groupByCategory(expenses);
  const statuses = budgets
    .map((budget) => toBudgetStatus(budget, groups.get(budget.categoryId)?.cents || 0))
    .sort((a, b) => b.percentage - a.percentage);
  const budgetCents = statuses.reduce((sum, s) => sum + toCents(s.budget), 0);
  const spentCents = statuses.reduce((sum, s) => sum + toCents(s.spent), 0);

  res.status(200).json({
    month,
    year,
    budgets: statuses,
    totals: {
      budget: fromCents(budgetCents),
      spent: fromCents(spentCents),
      remaining: fromCents(budgetCents - spentCents),
    },
  });
}

module.exports = { monthly, byCategory, budgetStatus };
