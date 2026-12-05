const { Ollama } = require('ollama');

function createOllamaClient(config) {
  return new Ollama({ host: config.baseUrl });
}

module.exports = { createOllamaClient };
