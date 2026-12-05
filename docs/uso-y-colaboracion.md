# Guía de Uso y Colaboración del Equipo

## 1. Asignación de Trabajo por Carpeta y Rol

Para minimizar conflictos de fusión (`merge conflicts`) entre los tres integrantes:

| Rol | Integrante | Carpetas principales | Rama asignada en el repo |
|---|---|---|---|
| **Rol 1 – Full Stack** | Alejandro Capellán | `frontend/src/`, `backend/src/routes/`, `backend/src/controllers/`, `backend/prisma/` | `feature/alejandro-fullstack` (y subramas `feature/*`) |
| **Rol 2 – IA y Datos** | John Alexander Cedano Reyes | `backend/src/services/ai/`, `backend/src/routes/ai*`, `backend/tests/ai*`, `docs/guion-demo.md` | `feature/john-ia-datos` (y subramas `feature/*`) |
| **Rol 3 – DevOps** | Junior Durán | `Dockerfile`, `docker-compose.yml`, `.github/`, `.env.example`, `docs/`, `CHANGELOG.md` | `chore/devops-setup` |

---

## 2. Primeros Pasos al Aceptar la Invitación en GitHub

1. Acepta la invitación enviada a tu cuenta de GitHub para colaborar en `Junior-duran/gestor-gastos-ia`.
2. Clona el repositorio en tu equipo:
   ```bash
   git clone https://github.com/Junior-duran/gestor-gastos-ia.git
   cd gestor-gastos-ia
   ```
3. Crea tu archivo `.env` local copiando `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Cambia directamente a tu rama asignada (o crea subramas `feature/...` desde `main`):
   ```bash
   git fetch origin
   # Para Alejandro (Rol 1 - Full Stack):
   git checkout feature/alejandro-fullstack

   # Para John (Rol 2 - IA y Datos):
   git checkout feature/john-ia-datos
   ```

---

## 3. Comandos Útiles del Día a Día

| Acción | Comando |
|---|---|
| Levantar todo el sistema con Docker | `docker compose up --build -d` |
| Ver estado de los contenedores | `docker compose ps` |
| Ejecutar linter en backend | `cd backend && npm run lint` |
| Ejecutar pruebas en backend (`82` tests) | `cd backend && npm test` |
| Ejecutar seed de categorías base | `cd backend && npm run prisma:seed` |
| Crear nueva migración en Prisma | `cd backend && npx prisma migrate dev --name descripcion` |
| Ejecutar linter en frontend | `cd frontend && npm run lint` |
| Ejecutar pruebas en frontend (`16` tests) | `cd frontend && npm test` |

---

## 4. Funciones del Sistema para la Demostración Final

1. **Gestión de cuentas:** Registro e inicio de sesión con JWT; cada usuario consulta únicamente sus propios gastos.
2. **Registro de gastos:** Crear, editar, eliminar y filtrar gastos por fecha y categoría.
3. **Presupuestos y reportes:** Definir presupuestos mensuales por categoría y visualizar gráficos por mes y categoría.
4. **Funciones con IA:**
   - Clasificación automática de categoría al describir un gasto.
   - Extracción de comercio, fecha y monto a partir de la foto de un ticket/factura.
   - Resumen mensual en lenguaje natural con recomendaciones de ahorro y alertas de presupuesto.
