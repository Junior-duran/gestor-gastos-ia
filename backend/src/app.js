const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const reportRoutes = require('./routes/reportRoutes');
const { createAiRouter } = require('./routes/aiRoutes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();
const corsOptions = { origin: process.env.CORS_ORIGIN || '*' };

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));

// Endpoint de salud para Docker Compose, Render/Railway y pruebas de CI
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'gestor-gastos-backend',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// Ruta raíz informativa
app.get('/api', (_req, res) => {
  res.status(200).json({
    message: 'API de Gestor de Gastos con IA operativa',
    docs: 'Consulta /docs en el repositorio para la arquitectura y endpoints planeados',
  });
});

// Rutas de negocio (Rol 1 – Full Stack) e Inteligencia Artificial (Rol 2 – IA y Datos)
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/ai', createAiRouter());

// Rutas no encontradas y manejo centralizado de errores (deben ir al final)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
