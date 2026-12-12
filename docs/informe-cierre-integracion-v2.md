# Informe de Cierre: Conexión de la IA con el Frontend y Trazabilidad FRC

**Proyecto:** Gestor de Gastos con Inteligencia Artificial  
**Asignatura:** Gestión de Configuración de Software I — Universidad Central del Este (UCE)  
**Responsable de Integración y DevOps (Rol 3):** Junior Durán (`2023-1146`)  
**Fecha:** 11 de diciembre de 2026  
**Punto de partida:** línea base `v1.0.0`  
**Estado final:** rama `main`, commit `376f30e`

Este informe continúa el de la entrega `v1.0.0`.

---

## 1. Resumen

- La interfaz web de Alejandro no usaba la API de IA de John. **Ya está conectada** e integrada en `main`.
- Todos los commits de `main` (71) y los 10 Pull Requests **indican ahora su FRC**.
- Las 138 pruebas automatizadas y GitHub Actions están **en verde**.
- **Falta probar con Docker y Ollama reales** y que el CCB apruebe cuatro FRC (sección 7).

---

## 2. El fallo: la IA no se comunicaba con el frontend

La API de IA funcionaba y estaba protegida con JWT, pero **ningún archivo del frontend la llamaba**. Las funciones de `FRC-002` a `FRC-006` solo se podían usar por línea de comandos.

Además, había cuatro diferencias entre lo que enviaba una parte y lo que esperaba la otra:

| Diferencia | Solución en el frontend |
|---|---|
| La API rechaza el comercio vacío (`null`) o de más de 100 caracteres | El campo vacío no se envía y el texto largo se recorta |
| La IA devuelve el nombre de la categoría, pero los gastos usan su `id` | Se busca el `id` que corresponde al nombre |
| `/api/ai/status` responde `503` cuando Ollama no está disponible | Se muestra como estado de la IA, no como un error |
| Un ticket puede venir en otra moneda | El monto no se copia como RD$ y se avisa al usuario |

El backend no se modificó.

---

## 3. Qué se agregó (`FRC-009`, PR #16)

| Función en pantalla | Endpoint | Archivo |
|---|---|---|
| **Leer ticket:** rellena el formulario con los datos de la foto para que el usuario los confirme | `POST /api/ai/receipt` | [AiExpenseAssistant.jsx](../frontend/src/components/expenses/AiExpenseAssistant.jsx) |
| **Sugerir categoría:** propone una según la descripción del gasto | `POST /api/ai/classify` | [AiExpenseAssistant.jsx](../frontend/src/components/expenses/AiExpenseAssistant.jsx) |
| **Resumen con IA:** total del mes, alertas de presupuesto y recomendaciones | `GET /api/ai/summary` | [AiSummaryCard.jsx](../frontend/src/components/dashboard/AiSummaryCard.jsx) |
| **Estado de la IA:** indica si Ollama está disponible | `GET /api/ai/status` | [AiSummaryCard.jsx](../frontend/src/components/dashboard/AiSummaryCard.jsx) |

Las llamadas están reunidas en [ai.js](../frontend/src/services/ai.js). También se corrigió el diálogo del formulario, que ahora se desplaza cuando no cabe en la pantalla, y se añadieron 11 pruebas.

Si la IA no está disponible, los gastos se pueden seguir registrando a mano.

---

## 4. Identificación de commits y Pull Requests (`FRC-011`)

La mayoría de los commits no indicaba a qué solicitud de cambio pertenecía.

- **Commits:** se añadió el FRC al título de 61. El contenido, los autores y las fechas no cambiaron.
- **Pull Requests:** se corrigieron los títulos del #7 (`FRC-008`) y del #15 (`FRC-010`). En los 8 ya fusionados se añadió una tabla con los identificadores anteriores y los actuales.
- **Registros nuevos:** `FRC-000` (commits anteriores al proceso de control de cambios), `FRC-009`, `FRC-010` y `FRC-011`.
- **Matriz de trazabilidad:** [TRAZABILIDAD.md](cambios/TRAZABILIDAD.md) relaciona cada commit con su FRC y su PR.

Para cambiar los títulos hubo que **reescribir el historial de Git**, con estas consecuencias:

- Cambiaron los identificadores de los commits, y se actualizaron 9 ramas de trabajo, `main` y 5 etiquetas.
- La protección de `main` se desactivó solo durante esa operación y se reactivó con las mismas reglas.
- Las fusiones hechas antes en GitHub perdieron la marca «Verified».
- El historial original se conserva en una copia de seguridad en el equipo de Junior Durán.

---

## 5. Integración en `main`

```mermaid
flowchart LR
    V1["v1.0.0"] --> PR15["PR #15 · FRC-010<br/>Script de arranque"]
    PR15 --> PR16["PR #16 · FRC-009 y FRC-011<br/>Conexión IA y trazabilidad"]
    PR16 --> M["main<br/>376f30e"]
    M --> A["feature/alejandro-fullstack"]
    M --> J["feature/john-ia-datos"]
```

| PR | Contenido | Aprobado por | Commit de fusión |
|---|---|---|---|
| [#15](https://github.com/Junior-duran/gestor-gastos-ia/pull/15) | `iniciar-proyecto.bat`, de Alejandro Capellán | Alejandro Capellán | `2b592f3` |
| [#16](https://github.com/Junior-duran/gestor-gastos-ia/pull/16) | Conexión con la IA y registros FRC | Alejandro Capellán | `376f30e` |

Las ramas de Alejandro y John quedaron en el mismo commit que `main`.

---

## 6. Pruebas realizadas sobre `main`

| Prueba | Resultado |
|---|---|
| Backend | 111 de 111 |
| Frontend | 27 de 27 (antes eran 16) |
| ESLint, Prettier y compilación con Vite | Sin errores |
| Recorrido completo: cuenta, categorías, gastos, presupuestos, reportes y comunicación con la API de IA | 19 de 19 comprobaciones |
| GitHub Actions en `main` y en las ramas de Alejandro y John | En verde |

Estas pruebas comprueban que la interfaz y la API se comunican correctamente. La validación con Docker, PostgreSQL y los modelos de Ollama está pendiente (sección 7).

---

## 7. Pendiente

| Tarea | Responsable |
|---|---|
| Ejecutar `iniciar-proyecto.bat` con Docker y Ollama, leer un ticket y generar el resumen | Equipo |
| Volver a clonar el repositorio y no subir nada desde copias anteriores | Alejandro y John |
| Aprobar `FRC-000`, `FRC-009`, `FRC-010` y `FRC-011` | CCB |
| Actualizar el estado de esos registros y completar la matriz con el PR #16 y las dos fusiones | Junior (Rol 3) |
| Decidir si se publica una versión nueva: `v1.0.0` no incluye la conexión con la IA | CCB |
| Confirmar si existe el secreto `DEPLOY_WEBHOOK_URL`, en caso de querer publicar en la nube | Junior (Rol 3) |

---

## 8. Antes y después

| Aspecto | `v1.0.0` | `main` actual |
|---|---|---|
| **Uso de la IA** | Solo por línea de comandos | Desde las pantallas de Gastos y Resumen |
| **Pruebas automatizadas** | 127 | 138 |
| **Commits de `main` sin FRC** | La mayoría | Ninguno |
| **Registros de cambio** | `FRC-001` a `FRC-008` | `FRC-000` a `FRC-011` |
| **Arranque en Windows** | Manual | `iniciar-proyecto.bat` |
