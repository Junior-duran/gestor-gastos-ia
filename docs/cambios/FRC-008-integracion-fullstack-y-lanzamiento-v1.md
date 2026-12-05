# FRC-008: Integración Full Stack y Endurecimiento DevOps para Lanzamiento v1.0.0

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-008` (PR #7 y PR Final de Lanzamiento) |
| **Título del cambio** | Integración de API Full Stack + Interfaz React Neo-Dark y endurecimiento de contenedores para `v1.0.0` |
| **Fecha de solicitud** | 2026-12-05 |
| **Solicitantes** | Alejandro Capellán (`2023-0669`, Rol 1) y Junior Durán (`2023-1146`, Rol 3) |
| **Línea Base origen** | `v0.2.0` / `v0.3.0` |
| **Línea Base destino** | `v1.0.0` |
| **Tipo de cambio** | **Perfectivo y Preventivo** |
| **Prioridad** | **Alta** |
| **Estado actual** | **Cerrado / Aprobado e Integrado en `main`** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- **Full Stack (Rol 1 – PR #7):** Autenticación JWT (`/api/auth`), categorías con seed (`/api/categories`), CRUD de gastos (`/api/expenses`), presupuestos (`/api/budgets`), reportes (`/api/reports`) e interfaz React + Tailwind Neo-Dark con gráficos Recharts.
- **DevOps y Producción (Rol 3):**
  - `backend/Dockerfile` — Ejecución automática e idempotente de `npm run prisma:seed` al iniciar el contenedor.
  - `frontend/nginx.conf.template` — `client_max_body_size 10M` para tickets fotográficos y `proxy_read_timeout 120s` (alineado con el timeout de 90s del cliente Ollama).
  - `.env.example`, `README.md`, `CHANGELOG.md` y `docs/*` — Consolidación documental completa para `v1.0.0`.

---

## 3. Resolución del Comité de Control de Cambios (CCB)

| Campo | Registro |
|---|---|
| **Decisión del CCB** | **Aprobado** |
| **Fecha de resolución** | 2026-12-05 |
| **Ramas y Pull Requests** | `feature/alejandro-fullstack` (PR #7) y `chore/devops-setup` → `main` (`v1.0.0`) |
| **Verificación de calidad** | Suite completa de backend y frontend en verde, ESLint, Prettier, Vite build y Docker build en GitHub Actions |
