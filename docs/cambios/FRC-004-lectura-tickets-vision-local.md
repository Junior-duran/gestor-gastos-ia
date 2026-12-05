# FRC-004: Lectura de Tickets por Foto con Modelo de Visión Local

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-004` (Issue #5 / PR #6) |
| **Título del cambio** | Endpoint `POST /api/ai/receipt` para extracción de comercio, fecha, monto y categoría desde imagen |
| **Fecha de solicitud** | 2026-12-04 |
| **Solicitante** | John Alexander Cedano Reyes (`2023-3781`) — Rol 2 (IA y Datos) |
| **Línea Base origen** | `v0.1.1` / `FRC-003` |
| **Línea Base destino** | `v0.2.0` |
| **Tipo de cambio** | **Perfectivo** |
| **Prioridad** | **Alta** |
| **Estado actual** | **Cerrado / Aprobado e Integrado en `main`** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- `backend/src/services/ai/receiptImage.js` — Validación de imagen en base64 / data URL (JPG, PNG, WEBP hasta 5 MB).
- `backend/src/services/ai/receiptReader.js` — Prompt multimodal, esquema JSON y normalización de montos, divisas (`DOP`, `USD`) y fechas (`AAAA-MM-DD`).
- `backend/src/services/ai/aiService.js` — Operación `readReceipt()` sobre `OLLAMA_VISION_MODEL` (`llama3.2-vision` / `qwen2.5vl:3b`).
- `backend/src/routes/aiRoutes.js` — Endpoint `POST /api/ai/receipt`.
- `backend/tests/ai-receipt.test.js` — 15 pruebas automatizadas en Vitest + Supertest.

---

## 3. Resolución del Comité de Control de Cambios (CCB)

| Campo | Registro |
|---|---|
| **Decisión del CCB** | **Aprobado** |
| **Revisado y aprobado por** | Junior Durán (`2023-1146`) — Rol 3 (DevOps y Gestión de Configuración) |
| **Fecha de resolución** | 2026-12-05 |
| **Rama y Pull Request** | `feature/ai-receipt-reading` → PR #6 fusionado en `main` (`059337f`, etiquetado `v0.2.0`) |
| **Verificación** | 34 pruebas acumuladas del módulo de IA aprobadas + validación local con `qwen2.5vl:3b` |
