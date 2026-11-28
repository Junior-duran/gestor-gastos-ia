# Estructura del Backend (`backend/src`)

Organización preparada para que **Rol 1 (Full Stack)** y **Rol 2 (IA y Datos)** trabajen de forma modular sin conflictos de ramas:

- `config/prisma.js`: Instancia compartida de `PrismaClient` conectada a PostgreSQL mediante `DATABASE_URL`.
- `routes/`: Definición de rutas Express (`/api/auth`, `/api/expenses`, `/api/budgets`, `/api/ai`).
- `controllers/`: Controladores HTTP (validación de entrada y respuestas JSON).
- `middlewares/`: Autenticación JWT (`authMiddleware`), manejo centralizado de errores.
- `services/`: Lógica de negocio e integración con el servidor local de IA **Ollama** (`aiService.js`).
