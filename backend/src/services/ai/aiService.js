const { getAiConfig } = require('./aiConfig');
const { createOllamaClient } = require('./ollamaClient');
const { DEFAULT_CATEGORIES, FALLBACK_CATEGORY } = require('./categories');
const {
  buildClassificationMessages,
  classificationSchema,
  parseClassification,
} = require('./classifier');
const { buildReceiptMessages, receiptSchema, parseReceipt } = require('./receiptReader');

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

function withFallback(categories) {
  return categories.includes(FALLBACK_CATEGORY) ? categories : [...categories, FALLBACK_CATEGORY];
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

  async function chatJson(model, messages, format) {
    try {
      const response = await ollama.chat({
        model,
        messages,
        format,
        options: { temperature: 0 },
        stream: false,
      });
      return response.message.content;
    } catch (error) {
      throw new AiUnavailableError(error);
    }
  }

  async function classifyExpense(expense, categories = DEFAULT_CATEGORIES) {
    const options = withFallback(categories);
    const content = await chatJson(
      config.textModel,
      buildClassificationMessages(expense, options),
      classificationSchema(options)
    );
    return { ...parseClassification(content, options), model: config.textModel };
  }

  async function readReceipt(imageBase64, categories = DEFAULT_CATEGORIES) {
    const options = withFallback(categories);
    const content = await chatJson(
      config.visionModel,
      buildReceiptMessages(imageBase64, options),
      receiptSchema(options)
    );
    return { ...parseReceipt(content, options), model: config.visionModel };
  }

  return { getStatus, classifyExpense, readReceipt };
}

module.exports = { createAiService, normalizeModelName, isModelInstalled, AiUnavailableError };
