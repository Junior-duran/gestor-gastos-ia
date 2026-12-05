const { Ollama } = require('ollama');

const DEFAULT_TIMEOUT_MS = 90000;

// Corta las peticiones a Ollama que superen el tiempo máximo para no dejar al usuario esperando.
function withTimeout(baseFetch, timeoutMs) {
  return (url, options = {}) => {
    const timeout = AbortSignal.timeout(timeoutMs);
    const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
    return baseFetch(url, { ...options, signal });
  };
}

function createOllamaClient(config, { fetch: baseFetch = fetch } = {}) {
  return new Ollama({
    host: config.baseUrl,
    fetch: withTimeout(baseFetch, config.timeoutMs || DEFAULT_TIMEOUT_MS),
  });
}

module.exports = { createOllamaClient, DEFAULT_TIMEOUT_MS };
