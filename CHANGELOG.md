# Changelog

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto se adhiere a [Semantic Versioning (SemVer)](https://semver.org/lang/es/).

## [Unreleased]

### Pendiente por integrar
- **Rol 1 (Desarrollo Full Stack):** Autenticación JWT, CRUD de gastos/categorías/presupuestos e interfaz de usuario con gráficos.
- **Rol 2 (IA y Datos):** Integración con API de IA (clasificación automática, lectura de tickets, resúmenes mensuales y alertas) y guion de demostración.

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
