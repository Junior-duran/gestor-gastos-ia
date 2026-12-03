const { getAiConfig } = require('./aiConfig');
const { createOllamaClient } = require('./ollamaClient');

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

  return { getStatus };
}

module.exports = { createAiService, normalizeModelName, isModelInstalled };
