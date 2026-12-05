const { getPrisma } = require('../utils/db');
const { HttpError } = require('../utils/httpError');
const { validateExpense, validateExpenseFilters } = require('../validators/expenseValidator');
const { toCategoryResponse } = require('./categoryController');

const INCLUDE_CATEGORY = { category: true };
const NEWEST_FIRST = [{ date: 'desc' }, { createdAt: 'desc' }];

function toExpenseResponse(expense) {
  return {
    id: expense.id,
    amount: Number(expense.amount),
    description: expense.description,
    merchant: expense.merchant,
    date: expense.date,
    receiptUrl: expense.receiptUrl,
    aiSuggested: expense.aiSuggested,
    categoryId: expense.categoryId,
    category: expense.category ? toCategoryResponse(expense.category) : undefined,
    createdAt: expense.createdAt,
    updatedAt: expense.updatedAt,
  };
}

// Busca un gasto del usuario de la sesión; si es de otro usuario responde 404 igual que si no existiera.
async function findOwnExpense(prisma, id, userId) {
  const expense = await prisma.expense.findFirst({
    where: { id, userId },
    include: INCLUDE_CATEGORY,
  });
  if (!expense) {
    throw new HttpError(404, 'El gasto no existe');
  }
  return expense;
}

async function assertCategoryExists(prisma, categoryId) {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    throw new HttpError(400, 'Datos del gasto inválidos', { categoryId: 'La categoría no existe' });
  }
}

function buildListWhere(userId, filters) {
  const where = { userId };
  if (filters.categoryId) where.categoryId = filters.categoryId;
  if (filters.from || filters.to) {
    where.date = {};
    if (filters.from) where.date.gte = filters.from;
    if (filters.to) where.date.lte = filters.to;
  }
  return where;
}

async function list(req, res) {
  const { errors, value: filters } = validateExpenseFilters(req.query);
  if (errors) {
    throw new HttpError(400, 'Filtros inválidos', errors);
  }

  const prisma = getPrisma(req);
  const where = buildListWhere(req.userId, filters);
  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: NEWEST_FIRST,
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
      include: INCLUDE_CATEGORY,
    }),
    prisma.expense.count({ where }),
  ]);

  res.status(200).json({
    expenses: expenses.map(toExpenseResponse),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  });
}

async function getById(req, res) {
  const expense = await findOwnExpense(getPrisma(req), req.params.id, req.userId);
  res.status(200).json({ expense: toExpenseResponse(expense) });
}

async function create(req, res) {
  const { errors, value } = validateExpense(req.body);
  if (errors) {
    throw new HttpError(400, 'Datos del gasto inválidos', errors);
  }

  const prisma = getPrisma(req);
  await assertCategoryExists(prisma, value.categoryId);
  const expense = await prisma.expense.create({
    data: { ...value, userId: req.userId },
    include: INCLUDE_CATEGORY,
  });

  res.status(201).json({ expense: toExpenseResponse(expense) });
}

async function update(req, res) {
  const { errors, value } = validateExpense(req.body, { partial: true });
  if (errors) {
    throw new HttpError(400, 'Datos del gasto inválidos', errors);
  }

  const prisma = getPrisma(req);
  await findOwnExpense(prisma, req.params.id, req.userId);
  if (value.categoryId) {
    await assertCategoryExists(prisma, value.categoryId);
  }
  const expense = await prisma.expense.update({
    where: { id: req.params.id },
    data: value,
    include: INCLUDE_CATEGORY,
  });

  res.status(200).json({ expense: toExpenseResponse(expense) });
}

async function remove(req, res) {
  const prisma = getPrisma(req);
  await findOwnExpense(prisma, req.params.id, req.userId);
  await prisma.expense.delete({ where: { id: req.params.id } });

  res.status(204).end();
}

module.exports = { list, getById, create, update, remove };
