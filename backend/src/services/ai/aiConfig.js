const DEFAULTS = {
  provider: 'ollama',
  baseUrl: 'http://localhost:11434',
  textModel: 'llama3.2',
  visionModel: 'llama3.2-vision',
};

function getAiConfig(env = process.env) {
  return {
    provider: env.AI_PROVIDER || DEFAULTS.provider,
    baseUrl: env.OLLAMA_BASE_URL || DEFAULTS.baseUrl,
    textModel: env.OLLAMA_MODEL || DEFAULTS.textModel,
    visionModel: env.OLLAMA_VISION_MODEL || DEFAULTS.visionModel,
  };
}

module.exports = { getAiConfig, DEFAULTS };
