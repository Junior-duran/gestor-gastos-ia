# FRC-007: Guion de Demostración en Vivo y Resumen Mensual Determinista en Servidor

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-007` (Issue #12 / PR #13) |
| **Título del cambio** | Guion paso a paso de demostración (`docs/guion-demo.md`), ticket de prueba y resumen calculado en servidor |
| **Fecha de solicitud** | 2026-12-05 |
| **Solicitante** | John Alexander Cedano Reyes (`2023-3781`) — Rol 2 (IA y Datos) |
| **Línea Base origen** | `v0.3.0` / `FRC-006` |
| **Línea Base destino** | `v1.0.0` |
| **Tipo de cambio** | **Correctivo y Perfectivo** |
| **Prioridad** | **Alta** |
| **Estado actual** | **Cerrado / Aprobado e Integrado en `main`** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- `backend/src/services/ai/monthlyReport.js` y `monthlySummary.js` — Cálculo exacto del resumen en el servidor delegando al modelo local únicamente las recomendaciones personalizadas.
- `docs/guion-demo.md` y `docs/demo/ticket-ejemplo.jpg` — Entregable oficial de demostración en vivo paso a paso con Docker Compose y Ollama.
- `backend/tests/ai-summary.test.js` — Ampliación de pruebas del resumen y filtro de recomendaciones.

---

## 3. Resolución del Comité de Control de Cambios (CCB)

| Campo | Registro |
|---|---|
| **Decisión del CCB** | **Aprobado** |
| **Revisado y aprobado por** | Junior Durán (`2023-1146`) — Rol 3 (DevOps y Gestión de Configuración) |
| **Fecha de resolución** | 2026-12-05 |
| **Rama y Pull Request** | `docs/ai-demo-guide` → PR #13 fusionado en `main` |
