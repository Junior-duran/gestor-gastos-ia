# Gestor de Gastos con Inteligencia Artificial

Proyecto final de la asignatura **Gestión de Configuración de Software I** — **Universidad Central del Este (UCE)**.
Aplicación web integral (**Full Stack + Inteligencia Artificial + DevOps**) para registrar y controlar gastos personales, definir presupuestos mensuales por categoría, escanear tickets y recibir recomendaciones inteligentes de ahorro.

---

## Equipo y División de Roles

| Integrante | Matrícula | Rol | Responsabilidades principales |
|---|---|---|---|
| **Alejandro Capellán** | 2023-0669 | **Rol 1 – Desarrollo Full Stack** | Interfaz web en React, API REST base, modelo de datos con Prisma, autenticación JWT y validaciones. |
| **John Alexander Cedano Reyes** | 2023-3781 | **Rol 2 – Inteligencia Artificial y Datos** | Integración con API de IA (clasificación de gastos, lectura de tickets, resúmenes y alertas), pruebas de IA y demostración en vivo. |
| **Junior Durán** | 2023-1146 | **Rol 3 – DevOps y Gestión de Configuración** | Organización del repositorio, estrategia de ramas/PRs, `Dockerfile` y `docker-compose.yml`, pipeline CI/CD en GitHub Actions, secretos y documentación técnica. |

**Docente:** Maestro Manuel Emilio José

---

## Stack Tecnológico

| Área | Tecnología |
|---|---|
| **Frontend** | React 18 + Vite 5, Tailwind CSS, React Router, Recharts, Axios |
| **Backend** | Node.js 20 + Express 4 |
| **Base de datos y ORM** | PostgreSQL 16 + Prisma ORM |
| **Autenticación** | JSON Web Tokens (JWT) + `bcryptjs` |
| **Inteligencia Artificial** | **Ollama** (IA local con modelos como `llama3.2` y `llama3.2-vision` / `llava`, SDK `ollama`) |
| **Pruebas y Calidad** | Vitest, Supertest, Testing Library, ESLint 9 y Prettier |
| **Contenedores** | Docker (multi-stage) + Docker Compose + Nginx |
| **CI/CD y Registro** | GitHub Actions + GitHub Container Registry (GHCR) |
| **Control de versiones** | Git + GitHub Flow + Conventional Commits + SemVer (`CHANGELOG.md`) |

---

## Arquitectura General

```mermaid
flowchart LR
    U["Usuario (Navegador)"] -->|"HTTP :5173"| FE["Contenedor Frontend (React + Nginx)"]
    FE -->|"REST /api"| BE["Contenedor Backend (Node.js + Express + Prisma)"]
    BE -->|"TCP :5432"| DB[("Contenedor PostgreSQL 16 + Volumen Docker")]
    BE -->|"HTTP Local :11434"| AI["Servidor IA Local (Ollama: Llama 3.2 / Vision)"]
```

---

## Arranque Rápido (Un solo comando con Docker Compose)

Cualquier integrante del equipo o evaluador puede levantar el entorno completo de forma reproducible:

```bash
# 1. Clonar el repositorio
git clone https://github.com/Junior-duran/gestor-gastos-ia.git
cd gestor-gastos-ia

# 2. Crear el archivo local de variables de entorno a partir de la plantilla
cp .env.example .env
# (En PowerShell: Copy-Item .env.example .env)
# Verifica en .env la URL y el modelo local de Ollama (OLLAMA_BASE_URL y OLLAMA_MODEL)

# 3. Construir y levantar todos los contenedores en segundo plano
docker compose up --build -d
```

### Servicios disponibles al levantar Docker Compose

- **Aplicación Web (Frontend):** http://localhost:5173
- **API REST (Backend Healthcheck):** http://localhost:4000/api/health
- **Base de Datos (PostgreSQL):** `localhost:5432`

Para detener los contenedores conservando los datos:

```bash
docker compose down
```

---

## Estructura del Repositorio

```text
gestor-gastos-ia/
├── .github/
│   ├── ISSUE_TEMPLATE/          # Plantillas para nuevas tareas y bugs
│   ├── workflows/ci-cd.yml      # Pipeline CI/CD (Lint, Tests, Build GHCR y Deploy)
│   └── PULL_REQUEST_TEMPLATE.md # Checklist de calidad para Pull Requests
├── backend/                     # API REST (Node.js + Express + Prisma)
│   ├── prisma/schema.prisma     # Modelo relacional (User, Category, Expense, Budget, AiRecommendation)
│   ├── src/                     # Código fuente modular (app, server, config, routes, services)
│   ├── tests/                   # Pruebas automatizadas con Vitest + Supertest
│   └── Dockerfile               # Imagen de producción del backend
├── frontend/                    # SPA (React + Vite + Tailwind CSS)
│   ├── src/                     # Vistas, componentes, cliente API Axios y pruebas
│   ├── nginx.conf.template      # Configuración SPA + proxy inverso hacia el backend
│   └── Dockerfile               # Imagen multi-stage (Node build -> Nginx Alpine)
├── docs/                        # Documentación técnica detallada
│   ├── arquitectura.md
│   ├── entorno-y-configuracion.md
│   ├── despliegue-y-cicd.md
│   └── uso-y-colaboracion.md
├── .env.example                 # Plantilla de variables de entorno (sin secretos reales)
├── .gitignore                   # Exclusión de secretos (.env), node_modules y artefactos
├── CHANGELOG.md                 # Historial de versiones bajo SemVer
├── CONTRIBUTING.md              # Reglas de ramas, commits y Pull Requests
└── docker-compose.yml           # Orquestación de db, backend y frontend
```

---

## Endpoints Principales de la API REST (`v1.0.0`)

| Módulo | Método y Ruta | Descripción |
|---|---|---|
| **Salud** | `GET /api/health` | Estado operativo y versión de la API (`1.0.0`). |
| **Autenticación** | `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me` | Registro, inicio de sesión con JWT y sesión activa. |
| **Categorías** | `GET /api/categories` | Lista las 9 categorías base (con auto-seed idempotente). |
| **Gastos** | `GET/POST /api/expenses` · `PUT/DELETE /api/expenses/:id` | CRUD con filtros por fecha/categoría y paginación. |
| **Presupuestos** | `GET/POST /api/budgets` · `PUT/DELETE /api/budgets/:id` | Presupuestos mensuales únicos por categoría. |
| **Reportes** | `GET /api/reports/monthly` · `/by-category` · `/budget-status` | Agregaciones anuales, por categoría y avance de presupuestos. |
| **IA Local (Ollama)** | `GET /api/ai/status` · `POST /api/ai/classify` · `POST /api/ai/receipt` · `GET /api/ai/summary` | Estado de modelos, clasificación de gastos, lectura de tickets y resumen mensual con alertas (protegidos con JWT). |

---

## Documentación Técnica (`docs/`)

1. [Arquitectura del Sistema y Modelo de Datos](docs/arquitectura.md)
2. [Configuración de Entorno, Variables y Secretos](docs/entorno-y-configuracion.md)
3. [Pipeline CI/CD, Protección de Ramas y Guía de Despliegue](docs/despliegue-y-cicd.md)
4. [Guía de Uso y Flujo de Colaboración del Equipo](docs/uso-y-colaboracion.md)
5. [Guion Paso a Paso para la Demostración en Vivo](docs/guion-demo.md)
6. [Guía de Contribución, Estándares de Git y Proceso FRC](CONTRIBUTING.md)
7. **Historial de Solicitudes de Cambio (FRC / CCB):**
   - [Matriz de trazabilidad: commits, FRC y PR](docs/cambios/TRAZABILIDAD.md)
   - [FRC-000: Línea Base Inicial](docs/cambios/FRC-000-linea-base-inicial.md)
   - [FRC-001: Migración a Ollama Local](docs/cambios/FRC-001-migracion-ia-local-ollama.md)
   - [FRC-002: Servicio Ollama y Endpoint de Estado](docs/cambios/FRC-002-servicio-ollama-y-estado-ia.md)
   - [FRC-003: Clasificación Automática de Gastos](docs/cambios/FRC-003-clasificacion-automatica-gastos.md)
   - [FRC-004: Lectura de Tickets por Visión Local](docs/cambios/FRC-004-lectura-tickets-vision-local.md)
   - [FRC-005: Resumen Mensual y Alertas con IA](docs/cambios/FRC-005-resumen-mensual-y-alertas-ia.md)
   - [FRC-006: Autenticación JWT y Timeout en Rutas de IA](docs/cambios/FRC-006-autenticacion-jwt-y-timeout-ia.md)
   - [FRC-007: Guion de Demostración y Resumen en Servidor](docs/cambios/FRC-007-guion-demo-y-resumen-servidor.md)
   - [FRC-008: Integración Full Stack y Lanzamiento v1.0.0](docs/cambios/FRC-008-integracion-fullstack-y-lanzamiento-v1.md)
   - [FRC-009: Conexión del Frontend con la API de IA](docs/cambios/FRC-009-conexion-frontend-api-ia.md)
   - [FRC-010: Script de Arranque en Windows](docs/cambios/FRC-010-script-arranque-windows.md)
   - [FRC-011: Identificación Retroactiva de Commits](docs/cambios/FRC-011-identificacion-retroactiva-commits.md)
