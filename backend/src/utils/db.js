// Devuelve el cliente de Prisma. Si app.locals.prisma está definido (por ejemplo,
// en las pruebas) se usa ese; si no, se usa la instancia compartida.
function getPrisma(req) {
  if (req.app.locals.prisma) {
    return req.app.locals.prisma;
  }
  return require('../config/prisma');
}

module.exports = { getPrisma };
