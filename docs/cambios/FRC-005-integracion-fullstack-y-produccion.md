# FRC-005: Integración Full Stack Completa y Endurecimiento de Contenedores para Lanzamiento v1.0.0

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-005` (PR #7 y PR #8) |
| **Título del cambio** | Integración de API Full Stack + Interfaz React Neo-Dark y ajustes DevOps de producción |
| **Fecha de solicitud** | 2026-12-05 |
| **Solicitantes** | Alejandro Capellán (`2023-0669`, Rol 1) y Junior Durán (`2023-1146`, Rol 3) |
| **Línea Base origen** | `v0.2.0` |
| **Línea Base destino** | `v0.3.0` → `v1.0.0` |
| **Tipo de cambio** | **Perfectivo y Preventivo** |
| **Prioridad** | **Alta** |
| **Estado actual** | **Cerrado / Aprobado e Integrado en `main`** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- **Backend Full Stack (`backend/`):**
  - `prisma/seed.js` y `src/constants/defaultCategories.js` — Carga idempotente de las 9 categorías base.
  - `src/controllers/`, `src/routes/`, `src/middlewares/` y `src/validators/` — Autenticación JWT (`/api/auth`), categorías (`/api/categories`), gastos con filtros y paginación (`/api/expenses`), presupuestos mensuales únicos (`/api/budgets`) y reportes agregados (`/api/reports`).
  - `src/app.js` — Unificación limpia de las rutas Full Stack del Rol 1 con `createAiRouter()` del Rol 2.
  - `tests/` — 48 pruebas de autenticación, categorías, gastos, presupuestos y reportes con base en memoria (`inMemoryPrisma.js`).
- **Frontend React (`frontend/`):**
  - `src/pages/`, `src/components/`, `src/context/AuthContext.jsx` y `src/services/` — Vistas de acceso, registro, resumen mensual con gráficos `Recharts`, tabla/formulario de gastos y gestión de presupuestos con diseño Neo-Dark.
  - `src/__tests__/` — 16 pruebas de componentes, rutas protegidas, formularios y validadores.
- **Infraestructura DevOps y Documentación (Rol 3):**
  - `backend/Dockerfile` — Ejecución automática de `npm run prisma:seed` tras sincronizar el esquema en el arranque del contenedor.
  - `frontend/nginx.conf.template` — Aumento de `client_max_body_size 10M` para tickets fotográficos y `proxy_read_timeout 120s` para inferencia local de Ollama.
  - `.env.example`, `README.md`, `CHANGELOG.md` y `docs/*` — Actualización integral para la línea base de lanzamiento `v1.0.0`.

---

## 3. Resolución del Comité de Control de Cambios (CCB)

| Campo | Registro |
|---|---|
| **Decisión del CCB** | **Aprobado** |
| **Fecha de resolución** | 2026-12-05 |
| **Ramas y Pull Requests** | `feature/alejandro-fullstack` (PR #7 → `v0.3.0`) y `chore/devops-setup` (PR #8 → `v1.0.0`) |
| **Verificación de calidad** | **98 pruebas automatizadas en verde** (`82` backend + `16` frontend), ESLint, Prettier, Vite build y Docker build en GitHub Actions |
