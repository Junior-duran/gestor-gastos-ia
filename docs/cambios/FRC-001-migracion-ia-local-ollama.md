# FRC-001: Migración del Proveedor de Inteligencia Artificial de Google Gemini API a Ollama Local

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-001` |
| **Título del cambio** | Sustitución de API externa (Google Gemini) por motor de IA local con **Ollama** |
| **Fecha de solicitud** | 2026-11-28 |
| **Solicitante** | Junior Durán (`2023-1146`) — Rol 3 (DevOps y Gestión de Configuración) |
| **Línea Base origen** | `v0.1.0` (commit `5f86c3c`) |
| **Línea Base destino** | `v0.1.1` |
| **Tipo de cambio** | **Adaptativo** (ajuste tecnológico y de entorno de ejecución) |
| **Prioridad** | **Alta** (define la interfaz de configuración antes del desarrollo del Rol 2) |
| **Estado actual** | **Cerrado / Implementado y Verificado** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

1. `.env.example` — Sustitución de `GEMINI_API_KEY` y `OPENAI_API_KEY` por `AI_PROVIDER=ollama`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL` y `OLLAMA_VISION_MODEL`.
2. `docker-compose.yml` — Configuración de variables de entorno de Ollama en `backend`, mapeo `host.docker.internal:host-gateway` y adición del perfil opcional `ollama` (`ollama/ollama:latest`) con volumen persistente.
3. `backend/package.json` — Cambio de dependencia `@google/generative-ai` por el SDK oficial `ollama` (`^0.5.10`).
4. `backend/src/README.md` — Actualización de lineamientos del módulo `services/` para el Rol 2.
5. `README.md` — Actualización de tabla de tecnologías, diagrama Mermaid de arquitectura y guía rápida.
6. `docs/arquitectura.md` — Actualización de descripción de capas, diagrama de contenedores y diagrama de secuencia con Ollama local (`:11434`).
7. `docs/entorno-y-configuracion.md` — Nuevo catálogo de variables y guía de descarga de modelos (`llama3.2` y `llama3.2-vision`).
8. `docs/despliegue-y-cicd.md` — Guía de despliegue adaptada a VM con Docker + Ollama local.
9. `CONTRIBUTING.md` — Actualización de ejemplos de ramas y convenciones de commits.

---

## 3. Descripción y Justificación

### Situación en la Línea Base `v0.1.0`
La línea base inicial contemplaba conectarse a una API comercial externa (Google Gemini / OpenAI) mediante una clave `GEMINI_API_KEY`.

### Cambio solicitado
Migrar la arquitectura, configuración de contenedores, dependencias base y documentación técnica para ejecutar los modelos de lenguaje y visión de manera **100% local a través de Ollama** (`llama3.2` para clasificación/resúmenes y `llama3.2-vision` / `llava` para lectura de tickets).

### Justificación
- **Autonomía y reproducibilidad:** Elimina límites de cuota gratuita, costos por token y dependencia de credenciales externas para cada integrante y para la evaluación académica.
- **Privacidad de datos financieros:** Los gastos y fotos de recibos de los usuarios se procesan localmente sin salir a servidores de terceros.
- **Alineación temprana:** Ejecutar el cambio antes de que el Rol 2 inicie la codificación de endpoints evita retrabajo en controladores y pruebas.

---

## 4. Análisis de Impacto

| Dimensión | Evaluación de impacto |
|---|---|
| **Frontend (`frontend/`)** | **Nulo.** El frontend continúa consumiendo únicamente la API REST interna (`/api/*`) del backend. |
| **Backend (`backend/`)** | **Bajo.** Se reemplaza el paquete cliente por `ollama` antes de escribir la lógica de negocio; el esquema Prisma (`AiRecommendation`) no requiere cambios. |
| **Infraestructura y Docker** | **Medio.** Se agrega resolución a `host.docker.internal:11434` y un servicio contenedorizado opcional bajo `--profile ollama`. |
| **Seguridad y Secretos** | **Positivo.** Se reduce la superficie de secretos externos requeridos en `.env` y en CI/CD. |
| **Plan de Reversión (Rollback)** | Revertir al tag `v0.1.0` mediante `git revert` en caso de incompatibilidad de hardware en el entorno de demostración. |

---

## 5. Resolución del Comité de Control de Cambios (CCB) y Trazabilidad

| Campo | Registro |
|---|---|
| **Comité (CCB)** | Junior Durán (Rol 3), Alejandro Capellán (Rol 1), John Alexander Cedano Reyes (Rol 2) |
| **Decisión del CCB** | **Aprobado** |
| **Fecha de resolución** | 2026-11-28 |
| **Responsable de ejecución** | Junior Durán (Rol 3 – DevOps y Gestión de Configuración) |
| **Rama Git utilizada** | `chore/devops-setup` integrada mediante `--no-ff` en `main` |
| **Commits asociados** | `853b0ea` / merge `99878f4` y registro formal en `v0.1.1` |
| **Verificación de calidad** | Verificación sin referencias residuales a APIs externas + validación de pipeline CI/CD en GitHub Actions |
