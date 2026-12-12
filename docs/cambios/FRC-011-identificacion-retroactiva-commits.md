# FRC-011: Identificación Retroactiva de Commits con su FRC

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-011` |
| **Título del cambio** | Identificación Retroactiva de Commits con su FRC |
| **Fecha de solicitud** | 2026-12-11 |
| **Solicitante** | Junior Durán (`2023-1146`) — Rol 3 (DevOps y Gestión de Configuración) |
| **Línea Base origen** | `v1.0.0` |
| **Tipo de cambio** | Correctivo |
| **Estado actual** | **Propuesto** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- Historial de Git — Se añade el código FRC al título de 61 commits.
- `docs/cambios/TRAZABILIDAD.md` — Equivalencia entre identificadores anteriores y nuevos.
- `CHANGELOG.md` — El PR #7 figuraba como `FRC-005`; corresponde a `FRC-008`.
- `FRC-001` a `FRC-004` — Referencias a commits actualizadas.

---

## 3. Descripción y Justificación

La mayoría de los commits no indicaba a qué solicitud de cambio pertenecía. Solo cambia el título: contenido, autor y fechas se conservan.

---

## 4. Análisis de Impacto

- Cambian los identificadores de todos los commits y las etiquetas deben volver a crearse.
- Los commits de fusión hechos en GitHub pierden la firma «Verified».
- Los Pull Requests ya fusionados siguen mostrando los commits anteriores.
- Cada integrante debe volver a clonar el repositorio.
- Reversión: restaurar las ramas y etiquetas desde la copia de seguridad previa.

---

## 5. Resolución del Comité de Control de Cambios (CCB) y Trazabilidad

| Campo | Registro |
|---|---|
| **Decisión del CCB** | Pendiente |
| **Rama y Pull Request** | Pendiente |
