const { getPrisma } = require('../utils/db');
const { HttpError } = require('../utils/httpError');
const { validateBudget, validateBudgetFilters } = require('../validators/budgetValidator');
const { toCategoryResponse, assertCategoryExists } = require('./categoryController');

const INCLUDE_CATEGORY = { category: true };
const NEWEST_MONTH_FIRST = [{ year: 'desc' }, { month: 'desc' }, { createdAt: 'asc' }];
const DUPLICATE_BUDGET = 'Ya existe un presupuesto para esa categoría en ese mes';

function toBudgetResponse(budget) {
  return {
    id: budget.id,
    amount: Number(budget.amount),
    month: budget.month,
    year: budget.year,
    categoryId: budget.categoryId,
    category: budget.category ? toCategoryResponse(budget.category) : undefined,
    createdAt: budget.createdAt,
    updatedAt: budget.updatedAt,
  };
}

// Si es de otro usuario responde 404 igual que si no existiera.
async function findOwnBudget(prisma, id, userId) {
  const budget = await prisma.budget.findFirst({
    where: { id, userId },
    include: INCLUDE_CATEGORY,
  });
  if (!budget) {
    throw new HttpError(404, 'El presupuesto no existe');
  }
  return budget;
}

// Traduce la restricción única (usuario, categoría, mes, año) a un 409 con mensaje claro.
async function withDuplicateCheck(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error.code === 'P2002') {
      throw new HttpError(409, DUPLICATE_BUDGET);
    }
    throw error;
  }
}

async function list(req, res) {
  const { errors, value: filters } = validateBudgetFilters(req.query);
  if (errors) {
    throw new HttpError(400, 'Filtros inválidos', errors);
  }

  const budgets = await getPrisma(req).budget.findMany({
    where: { userId: req.userId, ...filters },
    orderBy: NEWEST_MONTH_FIRST,
    include: INCLUDE_CATEGORY,
  });

  res.status(200).json({ budgets: budgets.map(toBudgetResponse) });
}

async function create(req, res) {
  const { errors, value } = validateBudget(req.body);
  if (errors) {
    throw new HttpError(400, 'Datos del presupuesto inválidos', errors);
  }

  const prisma = getPrisma(req);
  await assertCategoryExists(prisma, value.categoryId);
  const budget = await withDuplicateCheck(() =>
    prisma.budget.create({ data: { ...value, userId: req.userId }, include: INCLUDE_CATEGORY })
  );

  res.status(201).json({ budget: toBudgetResponse(budget) });
}

async function update(req, res) {
  const { errors, value } = validateBudget(req.body, { partial: true });
  if (errors) {
    throw new HttpError(400, 'Datos del presupuesto inválidos', errors);
  }

  const prisma = getPrisma(req);
  await findOwnBudget(prisma, req.params.id, req.userId);
  if (value.categoryId) {
    await assertCategoryExists(prisma, value.categoryId);
  }
  const budget = await withDuplicateCheck(() =>
    prisma.budget.update({ where: { id: req.params.id }, data: value, include: INCLUDE_CATEGORY })
  );

  res.status(200).json({ budget: toBudgetResponse(budget) });
}

async function remove(req, res) {
  const prisma = getPrisma(req);
  await findOwnBudget(prisma, req.params.id, req.userId);
  await prisma.budget.delete({ where: { id: req.params.id } });

  res.status(204).end();
}

module.exports = { list, create, update, remove };
