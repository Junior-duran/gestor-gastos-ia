const { HttpError } = require('../../utils/httpError');
const { getAiConfig } = require('./aiConfig');
const { createOllamaClient } = require('./ollamaClient');
const { DEFAULT_CATEGORIES, FALLBACK_CATEGORY } = require('./categories');
const {
  buildClassificationMessages,
  classificationSchema,
  parseClassification,
} = require('./classifier');
const { buildReceiptMessages, receiptSchema, parseReceipt } = require('./receiptReader');
const {
  buildRecommendationMessages,
  recommendationSchema,
  parseRecommendations,
} = require('./monthlySummary');

// En textos largos el modelo pequeño tiende a repetirse; se limita y se penaliza la repetición.
const SUMMARY_OPTIONS = { num_predict: 400, repeat_penalty: 1.15 };

class AiUnavailableError extends HttpError {
  constructor(message) {
    super(503, message);
    this.name = 'AiUnavailableError';
  }
}

class AiTimeoutError extends HttpError {
  constructor() {
    super(504, 'La IA tardó demasiado en responder. Inténtalo de nuevo en unos segundos.');
    this.name = 'AiTimeoutError';
  }
}

function toAiError(error, model) {
  if (error.name === 'TimeoutError' || error.name === 'AbortError') return new AiTimeoutError();
  if (error.status_code === 404) {
    return new AiUnavailableError(
      `El modelo ${model} no está instalado en Ollama. Ejecuta: ollama pull ${model}`
    );
  }
  return new AiUnavailableError(`No se pudo conectar con Ollama: ${error.message}`);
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

  async function chatJson(model, messages, format, options = {}) {
    try {
      const response = await ollama.chat({
        model,
        messages,
        format,
        options: { temperature: 0, ...options },
        stream: false,
      });
      return response.message.content;
    } catch (error) {
      throw toAiError(error, model);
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

  async function recommendSavings(stats, period) {
    const messages = buildRecommendationMessages(stats, period);
    const content = await chatJson(
      config.textModel,
      messages,
      recommendationSchema(stats),
      SUMMARY_OPTIONS
    );
    const prompt = messages.map((message) => message.content).join('\n');
    return { recommendations: parseRecommendations(content, prompt), model: config.textModel };
  }

  return { getStatus, classifyExpense, readReceipt, recommendSavings };
}

module.exports = {
  createAiService,
  normalizeModelName,
  isModelInstalled,
  AiUnavailableError,
  AiTimeoutError,
};
