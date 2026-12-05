const { HttpError } = require('../utils/httpError');

const PRISMA_ERRORS = {
  P2002: { status: 409, message: 'El registro ya existe' },
  P2025: { status: 404, message: 'El registro no existe' },
};

function notFound(req, _res, next) {
  next(new HttpError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
}

function toHttpError(error) {
  if (error instanceof HttpError) {
    return error;
  }
  if (error.type === 'entity.parse.failed') {
    return new HttpError(400, 'El cuerpo de la petición no es JSON válido');
  }
  if (error.type === 'entity.too.large') {
    return new HttpError(413, 'El cuerpo de la petición es demasiado grande');
  }
  const prismaError = PRISMA_ERRORS[error.code];
  if (prismaError) {
    return new HttpError(prismaError.status, prismaError.message);
  }
  return new HttpError(500, 'Error interno del servidor');
}

// Manejador central: todas las respuestas de error tienen la forma { error: { message, details } }.
function errorHandler(error, req, res, _next) {
  const httpError = toHttpError(error);
  if (httpError.status >= 500) {
    console.error(`[Backend] ${req.method} ${req.originalUrl}:`, error);
  }

  const body = { message: httpError.message };
  if (httpError.details) {
    body.details = httpError.details;
  }
  res.status(httpError.status).json({ error: body });
}

module.exports = { notFound, errorHandler };
