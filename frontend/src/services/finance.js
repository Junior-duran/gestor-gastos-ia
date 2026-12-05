import api from './api';

export async function listCategories() {
  const { data } = await api.get('/categories');
  return data.categories;
}

export async function listExpenses(params) {
  const { data } = await api.get('/expenses', { params });
  return data;
}

export async function createExpense(payload) {
  const { data } = await api.post('/expenses', payload);
  return data.expense;
}

export async function updateExpense(id, payload) {
  const { data } = await api.put(`/expenses/${id}`, payload);
  return data.expense;
}

export async function deleteExpense(id) {
  await api.delete(`/expenses/${id}`);
}

export async function createBudget(payload) {
  const { data } = await api.post('/budgets', payload);
  return data.budget;
}

export async function updateBudget(id, payload) {
  const { data } = await api.put(`/budgets/${id}`, payload);
  return data.budget;
}

export async function deleteBudget(id) {
  await api.delete(`/budgets/${id}`);
}

export async function getMonthlyReport(year) {
  const { data } = await api.get('/reports/monthly', { params: { year } });
  return data;
}

export async function getCategoryReport({ month, year }) {
  const { data } = await api.get('/reports/by-category', { params: { month, year } });
  return data;
}

export async function getBudgetStatus({ month, year }) {
  const { data } = await api.get('/reports/budget-status', { params: { month, year } });
  return data;
}
