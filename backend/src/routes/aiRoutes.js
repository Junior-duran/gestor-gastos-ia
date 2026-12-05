const express = require('express');
const { createAiService } = require('../services/ai/aiService');

function createAiRouter(aiService = createAiService()) {
  const router = express.Router();

  router.get('/status', async (_req, res) => {
    const status = await aiService.getStatus();
    res.status(status.ready ? 200 : 503).json(status);
  });

  return router;
}

module.exports = { createAiRouter };
