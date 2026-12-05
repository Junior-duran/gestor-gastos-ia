# FRC-005: Resumen Mensual, Recomendaciones y Alertas de Presupuesto con IA Local

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-005` (Issue #8 / PR #9) |
| **Título del cambio** | Endpoint `GET /api/ai/summary` con alertas de presupuesto y persistencia en `AiRecommendation` |
| **Fecha de solicitud** | 2026-12-05 |
| **Solicitante** | John Alexander Cedano Reyes (`2023-3781`) — Rol 2 (IA y Datos) |
| **Línea Base origen** | `v0.3.0` |
| **Línea Base destino** | `v1.0.0` |
| **Tipo de cambio** | **Perfectivo** |
| **Prioridad** | **Alta** |
| **Estado actual** | **Cerrado / Aprobado e Integrado en `main`** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- `backend/src/services/ai/spendingStats.js` y `monthlySummary.js` — Cálculo de gasto mensual por categoría, alertas de presupuesto y generación de recomendaciones en lenguaje natural con Ollama.
- `backend/src/services/ai/aiService.js` y `backend/src/routes/aiRoutes.js` — Exposición de `GET /api/ai/summary` y almacenamiento en `AiRecommendation`.
- `backend/tests/ai-summary.test.js` — Cobertura automatizada de resúmenes y alertas.

---

## 3. Resolución del Comité de Control de Cambios (CCB)

| Campo | Registro |
|---|---|
| **Decisión del CCB** | **Aprobado** |
| **Revisado y aprobado por** | Junior Durán (`2023-1146`) — Rol 3 (DevOps y Gestión de Configuración) |
| **Fecha de resolución** | 2026-12-05 |
| **Rama y Pull Request** | `feature/ai-monthly-summary` → PR #9 fusionado en `main` |
