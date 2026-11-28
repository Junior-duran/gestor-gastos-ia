# Estructura del Frontend (`frontend/src`)

Organización lista para **Rol 1 (Desarrollo Full Stack)**:

- `services/api.js`: Cliente Axios preconfigurado con interceptor de token JWT (`VITE_API_URL`).
- `pages/`: Vistas principales (`Login`, `Register`, `Dashboard`, `Expenses`, `TicketScanner`, `AiSummary`).
- `components/`: Componentes reutilizables (tablas, formularios, tarjetas de presupuesto, gráficos con Recharts).
- `context/`: Estado de sesión de usuario (`AuthContext`).
- `__tests__/`: Pruebas unitarias y de componentes con Vitest + React Testing Library.
