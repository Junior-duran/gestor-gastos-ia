const { DEFAULT_CATEGORIES } = require('../constants/defaultCategories');
const { getPrisma } = require('../utils/db');
const { HttpError } = require('../utils/httpError');

// Garantiza que existan las categorías base aunque no se haya ejecutado el seed.
async function ensureDefaultCategories(prisma) {
  const total = await prisma.category.count();
  if (total === 0) {
    await prisma.category.createMany({ data: DEFAULT_CATEGORIES, skipDuplicates: true });
  }
}

// Usada por gastos y presupuestos para rechazar una categoría inexistente con 400.
async function assertCategoryExists(prisma, categoryId) {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    throw new HttpError(400, 'Datos inválidos', { categoryId: 'La categoría no existe' });
  }
}

function toCategoryResponse(category) {
  return { id: category.id, name: category.name, icon: category.icon, color: category.color };
}

async function list(req, res) {
  const prisma = getPrisma(req);
  await ensureDefaultCategories(prisma);
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });

  res.status(200).json({ categories: categories.map(toCategoryResponse) });
}

module.exports = { list, toCategoryResponse, assertCategoryExists };
