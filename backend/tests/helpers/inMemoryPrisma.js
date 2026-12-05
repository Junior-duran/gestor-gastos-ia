import request from 'supertest';

// Sustituto en memoria del cliente de Prisma: cubre solo las consultas que usa la API.

function matchesDate(value, filter) {
  if (!filter) return true;
  if (filter.gte && value < filter.gte) return false;
  if (filter.lte && value > filter.lte) return false;
  return true;
}

function matchesWhere(record, where = {}) {
  return Object.entries(where).every(([key, condition]) => {
    if (condition === undefined) return true;
    if (key === 'date') return matchesDate(record.date, condition);
    return record[key] === condition;
  });
}

function sortRecords(records, orderBy) {
  const orders = Array.isArray(orderBy) ? orderBy : [orderBy].filter(Boolean);
  return [...records].sort((a, b) => {
    for (const order of orders) {
      const [field, direction] = Object.entries(order)[0];
      if (a[field] < b[field]) return direction === 'asc' ? -1 : 1;
      if (a[field] > b[field]) return direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
}

export function createInMemoryPrisma() {
  const users = [];
  const categories = [];
  const expenses = [];
  const budgets = [];
  let sequence = 0;
  const nextId = (prefix) => `${prefix}-${++sequence}`;

  const withCategory = (expense, include) =>
    include?.category
      ? { ...expense, category: categories.find((c) => c.id === expense.categoryId) }
      : { ...expense };

  return {
    user: {
      findUnique: async ({ where }) =>
        users.find((user) => (where.id ? user.id === where.id : user.email === where.email)) ??
        null,
      create: async ({ data }) => {
        const now = new Date();
        const user = { id: nextId('user'), createdAt: now, updatedAt: now, ...data };
        users.push(user);
        return user;
      },
    },
    category: {
      count: async () => categories.length,
      findUnique: async ({ where }) =>
        categories.find((c) => (where.id ? c.id === where.id : c.name === where.name)) ?? null,
      findMany: async ({ orderBy } = {}) => sortRecords(categories, orderBy),
      createMany: async ({ data }) => {
        const created = data.filter((item) => !categories.some((c) => c.name === item.name));
        created.forEach((item) =>
          categories.push({
            id: nextId('cat'),
            icon: null,
            color: null,
            createdAt: new Date(),
            ...item,
          })
        );
        return { count: created.length };
      },
    },
    expense: {
      count: async ({ where } = {}) => expenses.filter((e) => matchesWhere(e, where)).length,
      findMany: async ({ where, orderBy, skip = 0, take, include } = {}) => {
        const sorted = sortRecords(
          expenses.filter((e) => matchesWhere(e, where)),
          orderBy
        );
        const page = sorted.slice(skip, take === undefined ? undefined : skip + take);
        return page.map((e) => withCategory(e, include));
      },
      findFirst: async ({ where, include }) => {
        const expense = expenses.find((e) => matchesWhere(e, where));
        return expense ? withCategory(expense, include) : null;
      },
      create: async ({ data, include }) => {
        const now = new Date();
        const expense = {
          id: nextId('exp'),
          merchant: null,
          receiptUrl: null,
          aiSuggested: false,
          date: now,
          createdAt: now,
          updatedAt: now,
          ...data,
        };
        expenses.push(expense);
        return withCategory(expense, include);
      },
      update: async ({ where, data, include }) => {
        const index = expenses.findIndex((e) => e.id === where.id);
        expenses[index] = { ...expenses[index], ...data, updatedAt: new Date() };
        return withCategory(expenses[index], include);
      },
      delete: async ({ where }) => {
        const index = expenses.findIndex((e) => e.id === where.id);
        const [removed] = expenses.splice(index, 1);
        return removed;
      },
    },
    budget: {
      findMany: async ({ where, orderBy, include } = {}) =>
        sortRecords(
          budgets.filter((b) => matchesWhere(b, where)),
          orderBy
        ).map((b) => withCategory(b, include)),
      findFirst: async ({ where, include }) => {
        const budget = budgets.find((b) => matchesWhere(b, where));
        return budget ? withCategory(budget, include) : null;
      },
      create: async ({ data, include }) => {
        assertUniqueBudget(budgets, data);
        const now = new Date();
        const budget = { id: nextId('bud'), createdAt: now, updatedAt: now, ...data };
        budgets.push(budget);
        return withCategory(budget, include);
      },
      update: async ({ where, data, include }) => {
        const index = budgets.findIndex((b) => b.id === where.id);
        const updated = { ...budgets[index], ...data, updatedAt: new Date() };
        assertUniqueBudget(budgets, updated);
        budgets[index] = updated;
        return withCategory(updated, include);
      },
      delete: async ({ where }) => {
        const index = budgets.findIndex((b) => b.id === where.id);
        const [removed] = budgets.splice(index, 1);
        return removed;
      },
    },
  };
}

// Reproduce el @@unique([userId, categoryId, month, year]) del esquema.
function assertUniqueBudget(budgets, candidate) {
  const duplicate = budgets.some(
    (b) =>
      b.id !== candidate.id &&
      b.userId === candidate.userId &&
      b.categoryId === candidate.categoryId &&
      b.month === candidate.month &&
      b.year === candidate.year
  );
  if (duplicate) {
    throw Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
  }
}

let userCounter = 0;

export async function registerAndGetToken(app, overrides = {}) {
  userCounter += 1;
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: `Usuario ${userCounter}`,
      email: `usuario${userCounter}@correo.com`,
      password: 'claveSegura1',
      ...overrides,
    });
  return { token: response.body.token, user: response.body.user };
}
