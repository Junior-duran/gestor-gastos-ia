# FRC-003: Clasificación Automática de Gastos con IA Local

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-003` (Issue #3 / PR #4) |
| **Título del cambio** | Endpoint `POST /api/ai/classify` con esquema JSON estructurado en Ollama |
| **Fecha de solicitud** | 2026-12-03 |
| **Solicitante** | John Alexander Cedano Reyes (`2023-3781`) — Rol 2 (IA y Datos) |
| **Línea Base origen** | `v0.1.1` / `FRC-002` |
| **Línea Base destino** | `v0.2.0` |
| **Tipo de cambio** | **Perfectivo** |
| **Prioridad** | **Alta** |
| **Estado actual** | **Cerrado / Aprobado e Integrado en `main`** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- `backend/src/services/ai/categories.js` — Categorías base alineadas con el modelo de datos, fallback `Otros` y normalización sin diacríticos.
- `backend/src/services/ai/classifier.js` — Prompt estructurado, esquema JSON de salida y validación de confianza (`0` a `1`).
- `backend/src/services/ai/aiService.js` — Operación `classifyExpense()` sobre `OLLAMA_MODEL`.
- `backend/src/routes/aiRoutes.js` — Endpoint `POST /api/ai/classify` con validación de entrada (`400` / `503`).
- `backend/tests/ai-classify.test.js` — 12 pruebas automatizadas en Vitest + Supertest.

---

## 3. Resolución del Comité de Control de Cambios (CCB)

| Campo | Registro |
|---|---|
| **Decisión del CCB** | **Aprobado** |
| **Revisado y aprobado por** | Junior Durán (`2023-1146`) — Rol 3 (DevOps y Gestión de Configuración) |
| **Fecha de resolución** | 2026-12-05 |
| **Rama y Pull Request** | `feature/ai-expense-classification` → PR #4 fusionado en `main` (`b8fe166`) |
| **Verificación** | ESLint, Prettier y 12 pruebas automatizadas aprobadas en GitHub Actions |
