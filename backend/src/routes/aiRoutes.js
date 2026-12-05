const express = require('express');
const { requireAuth } = require('../middlewares/authMiddleware');
const { HttpError } = require('../utils/httpError');
const { createAiService } = require('../services/ai/aiService');
const { parseReceiptImage } = require('../services/ai/receiptImage');
const { createMonthlyReport } = require('../services/ai/monthlyReport');

const MAX_DESCRIPTION_LENGTH = 300;
const MAX_MERCHANT_LENGTH = 100;
const MAX_CATEGORIES = 30;
const MAX_CATEGORY_LENGTH = 50;

function isValidCategoryList(categories) {
  return (
    categories === undefined ||
    (Array.isArray(categories) &&
      categories.length > 0 &&
      categories.length <= MAX_CATEGORIES &&
      categories.every((c) => typeof c === 'string' && c.trim() && c.length <= MAX_CATEGORY_LENGTH))
  );
}

const CATEGORIES_ERROR =
  `Las categorías deben ser una lista de 1 a ${MAX_CATEGORIES} textos ` +
  `de hasta ${MAX_CATEGORY_LENGTH} caracteres.`;

function validateClassifyBody(body) {
  const { description, amount, merchant, categories } = body;

  if (typeof description !== 'string' || !description.trim()) {
    return 'La descripción del gasto es obligatoria.';
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return `La descripción no puede superar ${MAX_DESCRIPTION_LENGTH} caracteres.`;
  }
  if (amount !== undefined && (!Number.isFinite(amount) || amount < 0)) {
    return 'El monto debe ser un número positivo.';
  }
  if (merchant !== undefined && typeof merchant !== 'string') {
    return 'El comercio debe ser texto.';
  }
  if (typeof merchant === 'string' && merchant.length > MAX_MERCHANT_LENGTH) {
    return `El comercio no puede superar ${MAX_MERCHANT_LENGTH} caracteres.`;
  }
  if (!isValidCategoryList(categories)) {
    return CATEGORIES_ERROR;
  }
  return null;
}

function parsePeriod(query = {}, now = new Date()) {
  const month = query.month === undefined ? now.getUTCMonth() + 1 : Number(query.month);
  const year = query.year === undefined ? now.getUTCFullYear() : Number(query.year);

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return { error: 'El mes debe ser un número entre 1 y 12.' };
  }
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    return { error: 'El año debe ser un número entre 2000 y 2100.' };
  }
  return { month, year };
}

function bodyOf(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

// Mismo formato de error que el resto de la API: { error: { message, details } }.
function aiErrorHandler(err, _req, res, next) {
  if (!err.status) return next(err);
  const body = { message: err.message };
  if (err.details) body.details = err.details;
  return res.status(err.status).json({ error: body });
}

function createAiRouter(aiService = createAiService(), options = {}) {
  const { monthlyReport = createMonthlyReport({ aiService }), authenticate = requireAuth } =
    options;
  const router = express.Router();

  router.use(authenticate);

  router.get('/status', async (_req, res) => {
    const status = await aiService.getStatus();
    res.status(status.ready ? 200 : 503).json(status);
  });

  router.post('/classify', async (req, res, next) => {
    const body = bodyOf(req);
    const error = validateClassifyBody(body);
    if (error) return next(new HttpError(400, error));

    const { description, amount, merchant, categories } = body;
    try {
      const result = await aiService.classifyExpense(
        { description: description.trim(), amount, merchant },
        categories
      );
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  });

  router.post('/receipt', async (req, res, next) => {
    const { image, categories } = bodyOf(req);
    if (!isValidCategoryList(categories)) return next(new HttpError(400, CATEGORIES_ERROR));

    try {
      const { base64 } = parseReceiptImage(image);
      const result = await aiService.readReceipt(base64, categories);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  });

  router.get('/summary', async (req, res, next) => {
    const period = parsePeriod(req.query);
    if (period.error) return next(new HttpError(400, period.error));

    try {
      const report = await monthlyReport.generate(req.userId, period);
      return res.status(200).json(report);
    } catch (err) {
      return next(err);
    }
  });

  router.use(aiErrorHandler);

  return router;
}

module.exports = { createAiRouter, parsePeriod };
