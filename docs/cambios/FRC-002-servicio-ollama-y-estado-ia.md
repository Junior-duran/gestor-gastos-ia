# FRC-002: Incorporación del Módulo de IA Local (Servicio Ollama y Endpoint de Estado)

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-002` (Issue #1 / PR #2) |
| **Título del cambio** | Capa de servicio de IA local con Ollama y endpoint `GET /api/ai/status` |
| **Fecha de solicitud** | 2026-12-03 |
| **Solicitante** | John Alexander Cedano Reyes (`2023-3781`) — Rol 2 (IA y Datos) |
| **Línea Base origen** | `v0.1.1` |
| **Línea Base destino** | `v0.2.0` |
| **Tipo de cambio** | **Perfectivo** |
| **Prioridad** | **Alta** |
| **Estado actual** | **Cerrado / Aprobado e Integrado en `main`** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- `backend/src/app.js` — Montaje de `/api/ai`.
- `backend/src/services/ai/aiConfig.js` — Lectura de `AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL` y `OLLAMA_VISION_MODEL`.
- `backend/src/services/ai/ollamaClient.js` — Cliente del SDK oficial `ollama`.
- `backend/src/services/ai/aiService.js` — Operación `getStatus()` e inyección de cliente para pruebas.
- `backend/src/routes/aiRoutes.js` — Endpoint `GET /api/ai/status` (`200` listo / `503` no disponible).
- `backend/tests/ai-status.test.js` — 7 pruebas automatizadas en Vitest + Supertest.

---

## 3. Resolución del Comité de Control de Cambios (CCB)

| Campo | Registro |
|---|---|
| **Decisión del CCB** | **Aprobado** |
| **Revisado y aprobado por** | Junior Durán (`2023-1146`) — Rol 3 (DevOps y Gestión de Configuración) |
| **Fecha de resolución** | 2026-12-05 |
| **Rama y Pull Request** | `feature/ai-ollama-service` → PR #2 fusionado en `main` (`91508fd`) |
| **Verificación** | ESLint, Prettier y 7 pruebas unitarias/integración en verde en GitHub Actions |
