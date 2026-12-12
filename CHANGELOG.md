# Changelog

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto se adhiere a [Semantic Versioning (SemVer)](https://semver.org/lang/es/).

## [Unreleased]

### Fixed
- **`FRC-009`:** El frontend no llamaba a la API de IA. Ahora el formulario de gastos lee tickets y sugiere la categoría, y el Resumen muestra el estado de la IA, el resumen mensual, las alertas y las recomendaciones.

## [1.0.0] - 2026-12-05

### Added
- **Rol 2 (IA y Datos – PRs #9, #11 y #13 / `FRC-005`, `FRC-006`, `FRC-007`):**
  - Resumen mensual determinista con alertas de presupuesto y recomendaciones generadas con Ollama y persistidas en `AiRecommendation` (`GET /api/ai/summary`).
  - Protección JWT obligatoria en todas las rutas `/api/ai/*`, control de timeout de 90s hacia Ollama y formato unificado de errores.
  - Guion oficial de demostración paso a paso en `docs/guion-demo.md` con imagen de prueba `docs/demo/ticket-ejemplo.jpg`.

### Changed
- **Rol 3 (DevOps – `FRC-008`):**
  - `backend/Dockerfile`: Ejecución automática e idempotente de `npm run prisma:seed` al iniciar el contenedor para garantizar las 9 categorías base.
  - `frontend/nginx.conf.template`: Configuración de `client_max_body_size 10M` (soporte para fotos de tickets de hasta 5 MB en base64) y `proxy_read_timeout 120s` (superior al timeout de 90s de Ollama).
  - Actualización de versión a `1.0.0` en `backend`, `frontend` y `/api/health`.
  - Documentación técnica final actualizada con todos los endpoints REST, pantallas y registros formales `FRC-001` a `FRC-008`.

## [0.3.0] - 2026-12-05

### Added
- **Rol 1 (Desarrollo Full Stack – PR #7 / `FRC-008`):**
  - Autenticación completa con JWT (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`) y protección de rutas.
  - Seed idempotente y consulta de las 9 categorías base (`/api/categories`).
  - CRUD completo de gastos con validaciones, filtros por rango de fecha y categoría, y paginación (`/api/expenses`).
  - CRUD de presupuestos mensuales con restricción única por usuario, categoría, mes y año (`/api/budgets`).
  - Reportes agregados mensuales, distribución por categoría y estado de consumo de presupuestos (`/api/reports/*`).
  - Aplicación web completa en React + Tailwind CSS (estilo Neo-Dark) con `LoginPage`, `RegisterPage`, `DashboardPage` (gráficos Recharts), `ExpensesPage` y `BudgetsPage`.
  - Unificación de rutas Full Stack + IA en `backend/src/app.js` y **98 pruebas automatizadas integradas** (`82` backend + `16` frontend).

## [0.2.0] - 2026-12-05

### Added
- **Rol 2 (IA y Datos – PRs #2, #4 y #6 / `FRC-002`, `FRC-003`, `FRC-004`):**
  - Servicio local de IA con SDK `ollama` y verificación de disponibilidad de modelos en `GET /api/ai/status`.
  - Clasificación automática de gastos por descripción con esquema JSON restringido y nivel de confianza en `POST /api/ai/classify`.
  - Lectura multimodal de fotos de tickets/facturas con validación de imagen (JPG/PNG/WEBP hasta 5 MB) y normalización de comercio, fecha, monto y divisa en `POST /api/ai/receipt`.
  - 34 pruebas automatizadas dedicadas para el módulo de IA.

## [0.1.1] - 2026-11-28

### Added
- Proceso formal de **Control de Cambios (FRC / RFC)**:
  - Plantilla interactiva en GitHub Issues (`.github/ISSUE_TEMPLATE/solicitud_cambio_frc.md`).
  - Plantilla documental en `docs/cambios/PLANTILLA-FRC.md`.
  - Registro oficial `docs/cambios/FRC-001-migracion-ia-local-ollama.md`.
- Creación y publicación de ramas dedicadas por rol (`feature/alejandro-fullstack` y `feature/john-ia-datos`).

### Changed
- **FRC-001:** Migración del proveedor de IA de Google Gemini API a **Ollama (IA local)** en `.env.example`, `docker-compose.yml`, `backend/package.json` y toda la documentación técnica (`README.md` y `docs/`).

## [0.1.0] - 2026-11-27

### Added
- Estructura inicial del monorepo (`frontend/`, `backend/`, `docs/`, `.github/`).
- Configuración de gestión de configuración: `.gitignore`, `.env.example`, plantillas de Pull Request e Issues, y guía `CONTRIBUTING.md`.
- Esqueleto base funcional para Backend (`Node.js + Express + Prisma + Vitest + ESLint + Prettier`) con endpoint `/api/health` y esquema inicial en `prisma/schema.prisma`.
- Esqueleto base funcional para Frontend (`React + Vite + Tailwind CSS + Vitest + ESLint + Prettier`).
- Contenerización completa con `backend/Dockerfile`, `frontend/Dockerfile` (con Nginx) y `docker-compose.yml` orquestando `frontend`, `backend` y `PostgreSQL 16` con volumen persistente y healthchecks.
- Pipeline CI/CD en GitHub Actions (`.github/workflows/ci-cd.yml`) para lint, pruebas automatizadas, validación de build Docker, publicación en GitHub Container Registry (GHCR) y hook de despliegue continuo.
- Documentación técnica integral en `README.md` y carpeta `docs/` (arquitectura con diagramas Mermaid, entorno/configuración, despliegue/CI-CD y guía de flujo de trabajo para colaboradores).
