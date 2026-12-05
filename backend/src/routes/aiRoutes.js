const express = require('express');
const { createAiService } = require('../services/ai/aiService');

const MAX_DESCRIPTION_LENGTH = 300;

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
  if (
    categories !== undefined &&
    (!Array.isArray(categories) ||
      categories.length === 0 ||
      categories.some((c) => typeof c !== 'string' || !c.trim()))
  ) {
    return 'Las categorías deben ser una lista de textos.';
  }
  return null;
}

function createAiRouter(aiService = createAiService()) {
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
      if (err.statusCode) return res.status(err.statusCode).json({ error: err.message });
      return next(err);
    }
  });

  return router;
}

module.exports = { createAiRouter };
