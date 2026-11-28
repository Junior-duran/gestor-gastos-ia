# Pipeline CI/CD, Protección de Ramas y Guía de Despliegue

## 1. Flujo del Pipeline en GitHub Actions (`.github/workflows/ci-cd.yml`)

```mermaid
flowchart LR
    PR["Push / Pull Request"] --> BCI["Job 1: Backend Lint + Prisma + Vitest"]
    PR --> FCI["Job 2: Frontend Lint + Vitest + Vite Build"]
    BCI --> DOCKER["Job 3: Build Docker Images (y Push a GHCR en main/tags)"]
    FCI --> DOCKER
    DOCKER -->|"Solo push a main"| DEPLOY["Job 4: Deploy Webhook (Render / Railway)"]
```

### Comportamiento por evento
- **En Pull Requests y ramas de trabajo (`feature/*`, `fix/*`, `docs/*`, `chore/*`):**
  1. Ejecuta `ESLint`, `Prettier` y pruebas `Vitest` tanto en `backend/` como en `frontend/`.
  2. Verifica que `npx prisma generate` y `npm run build` (Vite) terminen sin errores.
  3. Construye ambas imágenes Docker para validar que ningún cambio rompa los `Dockerfile` (sin publicar aún en el registro).
- **Al fusionar en `main` o crear un tag `v*` (ej. `v0.1.0`):**
  1. Repite todas las validaciones de calidad y pruebas.
  2. Publica automáticamente las imágenes etiquetadas (`latest`, `sha-...`, `0.1.0`) en **GitHub Container Registry (GHCR)**:
     - `ghcr.io/junior-duran/gestor-gastos-ia-backend`
     - `ghcr.io/junior-duran/gestor-gastos-ia-frontend`
  3. Ejecuta el job `deploy` invocando `DEPLOY_WEBHOOK_URL` si está configurado en **GitHub Secrets**.

---

## 2. Reglas de Protección de la Rama `main`

En `Settings -> Branches -> Add branch ruleset / Branch protection rule` para `main`:

1. **Require a pull request before merging:** Activado (mínimo **1 aprobación** de otro compañero).
2. **Require status checks to pass before merging:** Activado, exigiendo los checks:
   - `Backend · Lint & Tests`
   - `Frontend · Lint, Tests & Build`
   - `Docker · Build & Publish (GHCR)`
3. **Do not allow bypassing the above settings:** Recomendado para garantizar trazabilidad completa en el historial del repositorio.

---

## 3. Versionado Semántico (SemVer) con Tags

Cada hito funcional estable se etiqueta en `main` siguiendo `vMAYOR.MENOR.PARCHE`:

- `v0.1.0`: Infraestructura DevOps inicial, Docker Compose, CI/CD y esqueletos base.
- `v0.2.0`: Autenticación JWT + CRUD de gastos, categorías y presupuestos (Rol 1).
- `v0.3.0`: Integración con IA para clasificación, tickets y resúmenes (Rol 2).
- `v1.0.0`: Versión final integrada y desplegada para demostración en vivo.

Comandos para publicar una nueva versión:

```bash
git checkout main
git pull origin main
# Actualizar CHANGELOG.md antes de etiquetar
git tag -a v0.2.0 -m "Release v0.2.0: módulo Full Stack de gastos y presupuestos"
git push origin v0.2.0
```

---

## 4. Guía de Despliegue (VM con Docker + Ollama o Render / Railway)

### Opción A: Máquina Virtual (VPS) con Docker Compose y Ollama Local (Recomendado para IA Local)
Al usar **Ollama** como motor de IA local sin depender de APIs externas, una VM con Docker permite ejecutar PostgreSQL, Backend, Frontend y Ollama en la misma red privada:

```bash
git clone https://github.com/Junior-duran/gestor-gastos-ia.git
cd gestor-gastos-ia
cp .env.example .env
# Configurar contraseñas seguras, JWT_SECRET y OLLAMA_BASE_URL=http://ollama:11434
nano .env
docker compose --profile ollama up --build -d
docker exec -it gestor-gastos-ollama ollama pull llama3.2
```

### Opción B: Render o Railway con Contenedores Docker
1. Crea una base de datos **PostgreSQL** gestionada y copia su `DATABASE_URL`.
2. Crea un **Web Service** para `backend` apuntando a `backend` (Runtime: `Docker`), y configura en *Environment Variables*:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `OLLAMA_BASE_URL` y `OLLAMA_MODEL` (apuntando al servicio privado/contenedor donde corra `ollama/ollama`)
   - `CORS_ORIGIN` (URL pública del servicio frontend)
3. Crea un **Web Service** (Docker) o **Static Site** para `frontend` configurando `BACKEND_URL` con la URL pública del backend.
4. Copia el **Deploy Hook URL** y guárdalo en GitHub (`Settings -> Secrets and variables -> Actions`) con el nombre `DEPLOY_WEBHOOK_URL`.
