# FRC-009: Conexión del Frontend con la API de Inteligencia Artificial

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-009` |
| **Título del cambio** | Conexión de la interfaz React (Rol 1) con los endpoints `/api/ai/*` (Rol 2) |
| **Fecha de solicitud** | 2026-12-11 |
| **Solicitante** | Junior Durán (`2023-1146`) — Rol 3 (DevOps y Gestión de Configuración) |
| **Línea Base origen** | `v1.0.0` |
| **Línea Base destino** | Por definir al publicar la próxima versión |
| **Tipo de cambio** | **Correctivo** |
| **Prioridad** | **Alta** |
| **Estado actual** | **En implementación (pendiente de revisión del CCB)** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- `frontend/src/services/ai.js` — Nuevo cliente de los cuatro endpoints de IA.
- `frontend/src/components/expenses/AiExpenseAssistant.jsx` — Botones «Leer ticket» y «Sugerir categoría».
- `frontend/src/components/expenses/ExpenseForm.jsx` — Incluye el asistente y recibe sus datos.
- `frontend/src/components/dashboard/AiSummaryCard.jsx` — Tarjeta «Resumen con IA» y estado de Ollama.
- `frontend/src/pages/DashboardPage.jsx` — Muestra la tarjeta en el Resumen.
- `frontend/src/components/ui.jsx` — El diálogo se desplaza cuando no cabe en la pantalla.
- `frontend/src/__tests__/` — 11 pruebas nuevas.

---

## 3. Descripción y Justificación

### Situación en la Línea Base actual
La API de IA está montada en `backend/src/app.js` y protegida con JWT, y el proxy `/api` funciona, pero ningún archivo del frontend la llama. Las funciones de `FRC-002` a `FRC-006` solo se podían usar por línea de comandos.

### Cambio solicitado

| Endpoint | Uso en la interfaz | FRC de origen |
|---|---|---|
| `GET /api/ai/status` | Indicador de estado en «Resumen con IA» | `FRC-002` |
| `POST /api/ai/classify` | «Sugerir categoría» en el formulario de gastos | `FRC-003` |
| `POST /api/ai/receipt` | «Leer ticket» rellena el formulario para que el usuario lo confirme | `FRC-004` |
| `GET /api/ai/summary` | «Generar resumen» con alertas y recomendaciones | `FRC-005` |

Diferencias de contrato resueltas en el frontend, sin modificar la API:

- `/classify` rechaza `merchant: null` y comercios de más de 100 caracteres: el campo vacío se omite y el largo se recorta.
- La IA devuelve el nombre de la categoría y los gastos usan su `id`: se busca la equivalencia.
- `/status` responde `503` con el detalle del estado: se trata como respuesta válida.
- Un ticket en otra moneda no se copia como RD$: se avisa al usuario.

### Justificación
Sin esta conexión, las funciones de IA no están disponibles para el usuario final.

---

## 4. Análisis de Impacto

| Dimensión | Evaluación de impacto |
|---|---|
| **Frontend / UI** | Nuevas acciones en el formulario de gastos y una tarjeta en el Resumen. El registro manual funciona igual si la IA no está disponible. |
| **Backend / API / Datos** | Sin cambios. |
| **Infraestructura / Docker / CI-CD** | Sin cambios ni variables nuevas. |
| **Documentación** | Este registro, `README.md` y `CHANGELOG.md`. |
| **Riesgo y Plan de Reversión (Rollback)** | Bajo. Revertir el Pull Request de `FRC-009`. |

---

## 5. Resolución del Comité de Control de Cambios (CCB) y Trazabilidad

| Campo | Registro |
|---|---|
| **Decisión del CCB** | Pendiente |
| **Fecha de resolución** | Pendiente |
| **Responsable de ejecución** | Junior Durán (`2023-1146`) — Rol 3 |
| **Rama Git utilizada** | `fix/frc-009-conexion-frontend-ia` |
| **Commit / Pull Request** | Pendiente de abrir |
| **Verificación de calidad** | ESLint, Prettier y `vite build` sin errores; 111 pruebas de backend y 27 de frontend aprobadas. Recorrido en navegador con el backend real, base de datos en memoria y Ollama simulado. Falta validar con Docker y Ollama reales. |
