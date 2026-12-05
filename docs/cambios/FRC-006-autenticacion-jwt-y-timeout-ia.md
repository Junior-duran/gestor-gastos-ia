# FRC-006: Autenticación JWT, Tiempo de Espera y Validación en las Rutas de IA

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-006` (Issue #10 / PR #11) |
| **Título del cambio** | Protección JWT en `/api/ai/*`, timeout de 90s hacia Ollama y manejo unificado de errores |
| **Fecha de solicitud** | 2026-12-05 |
| **Solicitante** | John Alexander Cedano Reyes (`2023-3781`) — Rol 2 (IA y Datos) |
| **Línea Base origen** | `v0.3.0` / `FRC-005` |
| **Línea Base destino** | `v1.0.0` |
| **Tipo de cambio** | **Preventivo** |
| **Prioridad** | **Alta** |
| **Estado actual** | **Cerrado / Aprobado e Integrado en `main`** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- `backend/src/services/ai/ollamaClient.js` — Control de tiempo máximo (`AbortSignal.timeout`) de 90 segundos en peticiones a Ollama.
- `backend/src/routes/aiRoutes.js` — Exigencia de autenticación JWT (`authMiddleware`) en `/api/ai/*` y homologación de respuestas de error con el resto del backend.
- `backend/tests/ai-hardening.test.js` — Pruebas de autenticación, expiración de tiempo y validación de entradas.

---

## 3. Resolución del Comité de Control de Cambios (CCB)

| Campo | Registro |
|---|---|
| **Decisión del CCB** | **Aprobado** |
| **Revisado y aprobado por** | Junior Durán (`2023-1146`) — Rol 3 (DevOps y Gestión de Configuración) |
| **Fecha de resolución** | 2026-12-05 |
| **Rama y Pull Request** | `feature/ai-auth-hardening` → PR #11 fusionado en `main` |
