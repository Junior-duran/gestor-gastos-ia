import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import aiServiceModule from '../src/services/ai/aiService.js';
import aiConfigModule from '../src/services/ai/aiConfig.js';
import aiRoutesModule from '../src/routes/aiRoutes.js';

const { createAiService, normalizeModelName } = aiServiceModule;
const { getAiConfig } = aiConfigModule;
const { createAiRouter } = aiRoutesModule;

const config = getAiConfig({
  OLLAMA_BASE_URL: 'http://ollama-prueba:11434',
  OLLAMA_MODEL: 'llama3.2',
  OLLAMA_VISION_MODEL: 'llama3.2-vision',
});

function fakeClient(modelNames) {
  return { list: async () => ({ models: modelNames.map((name) => ({ name })) }) };
}

const offlineClient = {
  list: async () => {
    throw new Error('connect ECONNREFUSED');
  },
};

const signedIn = (req, _res, next) => {
  req.userId = 'usuario-1';
  next();
};

describe('getAiConfig', () => {
  it('usa valores por defecto cuando no hay variables de entorno', () => {
    const defaults = getAiConfig({});
    expect(defaults.provider).toBe('ollama');
    expect(defaults.baseUrl).toBe('http://localhost:11434');
    expect(defaults.textModel).toBe('llama3.2');
  });
});

describe('normalizeModelName', () => {
  it('agrega la etiqueta latest solo si falta', () => {
    expect(normalizeModelName('llama3.2')).toBe('llama3.2:latest');
    expect(normalizeModelName('llava:7b')).toBe('llava:7b');
  });
});

describe('aiService.getStatus', () => {
  it('marca el servicio como listo cuando ambos modelos están instalados', async () => {
    const service = createAiService({
      config,
      client: fakeClient(['llama3.2:latest', 'llama3.2-vision:latest']),
    });
    const status = await service.getStatus();

    expect(status.reachable).toBe(true);
    expect(status.ready).toBe(true);
    expect(status.models.text.installed).toBe(true);
    expect(status.models.vision.installed).toBe(true);
  });

  it('indica qué modelo falta por descargar', async () => {
    const service = createAiService({ config, client: fakeClient(['llama3.2:latest']) });
    const status = await service.getStatus();

    expect(status.reachable).toBe(true);
    expect(status.ready).toBe(false);
    expect(status.models.vision.installed).toBe(false);
  });

  it('no lanza error si Ollama no responde', async () => {
    const service = createAiService({ config, client: offlineClient });
    const status = await service.getStatus();

    expect(status.reachable).toBe(false);
    expect(status.ready).toBe(false);
    expect(status.error).toMatch(/ECONNREFUSED/);
  });
});

describe('GET /api/ai/status', () => {
  function buildApp(client) {
    const app = express();
    app.use(
      '/api/ai',
      createAiRouter(createAiService({ config, client }), { authenticate: signedIn })
    );
    return app;
  }

  it('responde 200 cuando la IA local está lista', async () => {
    const app = buildApp(fakeClient(['llama3.2', 'llama3.2-vision']));
    const response = await request(app).get('/api/ai/status');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ provider: 'ollama', ready: true });
  });

  it('responde 503 cuando Ollama no está disponible', async () => {
    const response = await request(buildApp(offlineClient)).get('/api/ai/status');

    expect(response.status).toBe(503);
    expect(response.body.reachable).toBe(false);
  });
});
