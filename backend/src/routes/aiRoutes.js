const express = require('express');
const { createAiService } = require('../services/ai/aiService');
const { parseReceiptImage } = require('../services/ai/receiptImage');
const { createMonthlyReport } = require('../services/ai/monthlyReport');

const MAX_DESCRIPTION_LENGTH = 300;

function isValidCategoryList(categories) {
  return (
    categories === undefined ||
    (Array.isArray(categories) &&
      categories.length > 0 &&
      categories.every((c) => typeof c === 'string' && c.trim()))
  );
}

function sendError(err, res, next) {
  if (err.statusCode) return res.status(err.statusCode).json({ error: err.message });
  return next(err);
}

function validateClassifyBody(body = {}) {
  const { description, amount, merchant, categories } = body;

  if (typeof description !== 'string' || !description.trim()) {
    return 'La descripción del gasto es obligatoria.';
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return `La descripción no puede superar ${MAX_DESCRIPTION_LENGTH} caracteres.`;
  }
  if (amount !== undefined && (typeof amount !== 'number' || amount < 0)) {
    return 'El monto debe ser un número positivo.';
  }
  if (merchant !== undefined && typeof merchant !== 'string') {
    return 'El comercio debe ser texto.';
  }
  if (!isValidCategoryList(categories)) {
    return 'Las categorías deben ser una lista de textos.';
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

// Hasta conectar el middleware JWT, solo se exige que la petición traiga req.userId.
function requireUser(req, res, next) {
  if (!req.userId) return res.status(401).json({ error: 'Debes iniciar sesión.' });
  return next();
}

function createAiRouter(aiService = createAiService(), options = {}) {
  const { monthlyReport = createMonthlyReport({ aiService }), authenticate = requireUser } =
    options;
  const router = express.Router();

  router.get('/status', async (_req, res) => {
    const status = await aiService.getStatus();
    res.status(status.ready ? 200 : 503).json(status);
  });

  router.post('/classify', async (req, res, next) => {
    const error = validateClassifyBody(req.body);
    if (error) return res.status(400).json({ error });

    const { description, amount, merchant, categories } = req.body;
    try {
      const result = await aiService.classifyExpense(
        { description: description.trim(), amount, merchant },
        categories
      );
      return res.status(200).json(result);
    } catch (err) {
      return sendError(err, res, next);
    }
  });

  router.post('/receipt', async (req, res, next) => {
    const { image, categories } = req.body || {};
    if (!isValidCategoryList(categories)) {
      return res.status(400).json({ error: 'Las categorías deben ser una lista de textos.' });
    }

    try {
      const { base64 } = parseReceiptImage(image);
      const result = await aiService.readReceipt(base64, categories);
      return res.status(200).json(result);
    } catch (err) {
      return sendError(err, res, next);
    }
  });

  router.get('/summary', authenticate, async (req, res, next) => {
    const period = parsePeriod(req.query);
    if (period.error) return res.status(400).json({ error: period.error });

    try {
      const report = await monthlyReport.generate(req.userId, period);
      return res.status(200).json(report);
    } catch (err) {
      return sendError(err, res, next);
    }
  });

  return router;
}

module.exports = { createAiRouter, parsePeriod };
