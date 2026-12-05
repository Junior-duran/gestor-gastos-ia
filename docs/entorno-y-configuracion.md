# Configuración de Entorno, Variables y Secretos

## 1. Principios de Gestión de Configuración

- Ningún archivo `.env` con contraseñas de base de datos o `JWT_SECRET` se sube jamás a Git (bloqueado en `.gitignore`).
- La inteligencia artificial se ejecuta localmente mediante **Ollama**, por lo que no se requieren claves de APIs comerciales externas.
- El repositorio mantiene siempre actualizado `.env.example` con los nombres exactos de todas las variables necesarias.
- En integración continua y producción, los valores sensibles se inyectan mediante **GitHub Secrets** y las variables de entorno del servidor de despliegue.

---

## 2. Catálogo de Variables de Entorno (`.env.example`)

| Variable | Servicio | Descripción | Valor de ejemplo local |
|---|---|---|---|
| `NODE_ENV` | Backend | Modo de ejecución (`development`, `test`, `production`) | `development` |
| `POSTGRES_USER` | PostgreSQL | Usuario de la base de datos | `gastos_user` |
| `POSTGRES_PASSWORD` | PostgreSQL | Contraseña del usuario de PostgreSQL | `cambia_esta_clave_segura` |
| `POSTGRES_DB` | PostgreSQL | Nombre de la base de datos | `gestor_gastos_db` |
| `POSTGRES_PORT` | PostgreSQL | Puerto expuesto en el host | `5432` |
| `DATABASE_URL` | Backend (Prisma) | Cadena de conexión completa a PostgreSQL | `postgresql://gastos_user:...@db:5432/gestor_gastos_db?schema=public` |
| `BACKEND_PORT` | Backend | Puerto HTTP del servidor Express | `4000` |
| `JWT_SECRET` | Backend | Clave secreta para firmar y verificar tokens JWT | `secreto_largo_aleatorio` |
| `JWT_EXPIRES_IN` | Backend | Tiempo de expiración del token JWT | `7d` |
| `CORS_ORIGIN` | Backend | Origen permitido para peticiones del navegador | `http://localhost:5173` |
| `AI_PROVIDER` | Backend (IA) | Motor de IA configurado | `ollama` |
| `OLLAMA_BASE_URL` | Backend (IA) | URL del servidor local de Ollama | `http://host.docker.internal:11434` (Docker) o `http://localhost:11434` (local) |
| `OLLAMA_MODEL` | Backend (IA) | Modelo local para clasificación, resúmenes y alertas | `llama3.2` |
| `OLLAMA_VISION_MODEL` | Backend (IA) | Modelo multimodal local para lectura de tickets/fotos | `llama3.2-vision` (o `qwen2.5vl:3b`) |
| `FRONTEND_PORT` | Frontend | Puerto publicado del contenedor Nginx en el host | `5173` |
| `VITE_API_URL` | Frontend | URL base de la API consumida por Axios | `http://localhost:4000/api` |

---

## 3. Preparación de Ollama y Ejecución con Docker Compose (Recomendado)

### Opción 1: Usando Ollama instalado en la máquina host
```bash
# Descargar modelos locales en Ollama
ollama pull llama3.2
ollama pull llama3.2-vision

# Copiar plantilla de variables y levantar contenedores
cp .env.example .env
docker compose up --build -d
```

### Opción 2: Levantando también Ollama dentro de Docker Compose
```bash
cp .env.example .env
# Ajusta OLLAMA_BASE_URL=http://ollama:11434 en tu .env
docker compose --profile ollama up --build -d
docker exec -it gestor-gastos-ollama ollama pull llama3.2
```

---

## 4. Ejecución Local para Desarrollo (Sin Docker en Frontend/Backend)

Si **Rol 1** o **Rol 2** desean desarrollar con recarga en caliente (`hot reload`) levantando únicamente la base de datos en Docker:

```bash
# 1. Levantar solo PostgreSQL en Docker
docker compose up -d db

# 2. Configurar y arrancar el Backend
cd backend
npm install
# Asegúrate de que DATABASE_URL apunte a @localhost:5432 en tu .env
npx prisma generate
npx prisma db push
npm run dev

# 3. En otra terminal, arrancar el Frontend
cd frontend
npm install
npm run dev
```

---

## 5. Secretos en GitHub (`Settings -> Secrets and variables -> Actions`)

| Nombre del Secreto | Uso en `.github/workflows/ci-cd.yml` |
|---|---|
| `GITHUB_TOKEN` | Automático en GitHub Actions; permite autenticar y publicar imágenes en `ghcr.io`. |
| `DEPLOY_WEBHOOK_URL` | Deploy Hook proporcionado por Render o Railway para actualizar el entorno tras cada integración exitosa en `main`. |
