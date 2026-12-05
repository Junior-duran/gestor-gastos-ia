const { buildResult } = require('./common');
const { MONTH_ERROR, YEAR_ERROR, parseMonth, parseYear } = require('./budgetValidator');

function validateYearQuery(query = {}) {
  const errors = {};
  const year = parseYear(query.year);
  if (!year) errors.year = YEAR_ERROR;
  return buildResult(errors, { year });
}

function validateMonthQuery(query = {}) {
  const errors = {};
  const month = parseMonth(query.month);
  const year = parseYear(query.year);
  if (!month) errors.month = MONTH_ERROR;
  if (!year) errors.year = YEAR_ERROR;
  return buildResult(errors, { month, year });
}

module.exports = { validateYearQuery, validateMonthQuery };
