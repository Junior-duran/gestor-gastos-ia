# Configuración de Entorno, Variables y Secretos

## 1. Principios de Gestión de Configuración

- Ningún archivo `.env` con contraseñas, `JWT_SECRET` o `GEMINI_API_KEY` se sube jamás a Git (bloqueado en `.gitignore`).
- El repositorio mantiene siempre actualizado `.env.example` con los nombres exactos de todas las variables necesarias.
- En integración continua y producción, los valores sensibles se inyectan mediante **GitHub Secrets** y las variables de entorno del proveedor cloud (**Render** o **Railway**).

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
| `AI_PROVIDER` | Backend (IA) | Proveedor activo (`gemini` u `openai`) | `gemini` |
| `GEMINI_API_KEY` | Backend (IA) | Clave de API de Google AI Studio (Gemini) | `AIza...` |
| `GEMINI_MODEL` | Backend (IA) | Modelo de Gemini utilizado | `gemini-2.0-flash` |
| `FRONTEND_PORT` | Frontend | Puerto publicado del contenedor Nginx en el host | `5173` |
| `VITE_API_URL` | Frontend | URL base de la API consumida por Axios | `http://localhost:4000/api` |

---

## 3. Ejecución con Docker Compose (Recomendado)

```bash
# Copiar plantilla de variables
cp .env.example .env

# Construir imágenes e iniciar contenedores
docker compose up --build -d

# Consultar logs en tiempo real
docker compose logs -f backend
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
