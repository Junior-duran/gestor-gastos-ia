const { getAiConfig } = require('./aiConfig');
const { createOllamaClient } = require('./ollamaClient');
const { DEFAULT_CATEGORIES, FALLBACK_CATEGORY } = require('./categories');
const {
  buildClassificationMessages,
  classificationSchema,
  parseClassification,
} = require('./classifier');

class AiUnavailableError extends Error {
  constructor(cause) {
    super(`No se pudo conectar con Ollama: ${cause.message}`);
    this.name = 'AiUnavailableError';
    this.statusCode = 503;
  }
}

// Ollama lista los modelos con etiqueta (llama3.2:latest); sin etiqueta se asume latest.
function normalizeModelName(name) {
  return name.includes(':') ? name : `${name}:latest`;
}

function isModelInstalled(installedNames, wanted) {
  const target = normalizeModelName(wanted);
  return installedNames.some((name) => normalizeModelName(name) === target);
}

function createAiService({ config = getAiConfig(), client } = {}) {
  const ollama = client || createOllamaClient(config);

  async function getStatus() {
    const base = { provider: config.provider, baseUrl: config.baseUrl };

    try {
      const { models = [] } = await ollama.list();
      const installed = models.map((m) => m.name || m.model);

      const text = {
        name: config.textModel,
        installed: isModelInstalled(installed, config.textModel),
      };
      const vision = {
        name: config.visionModel,
        installed: isModelInstalled(installed, config.visionModel),
      };

      return {
        ...base,
        reachable: true,
        ready: text.installed && vision.installed,
        models: { text, vision },
      };
    } catch (error) {
      return {
        ...base,
        reachable: false,
        ready: false,
        error: `No se pudo conectar con Ollama: ${error.message}`,
      };
    }
  }

  async function classifyExpense(expense, categories = DEFAULT_CATEGORIES) {
    const options = categories.includes(FALLBACK_CATEGORY)
      ? categories
      : [...categories, FALLBACK_CATEGORY];

    let response;
    try {
      response = await ollama.chat({
        model: config.textModel,
        messages: buildClassificationMessages(expense, options),
        format: classificationSchema(options),
        options: { temperature: 0 },
        stream: false,
      });
    } catch (error) {
      throw new AiUnavailableError(error);
    }

    return { ...parseClassification(response.message.content, options), model: config.textModel };
  }

  return { getStatus, classifyExpense };
}

module.exports = { createAiService, normalizeModelName, isModelInstalled, AiUnavailableError };
