// Carga (o actualiza) las categorías base. Uso: npm run prisma:seed
const { PrismaClient } = require('@prisma/client');
const { DEFAULT_CATEGORIES } = require('../src/constants/defaultCategories');

const prisma = new PrismaClient();

async function main() {
  for (const category of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: { icon: category.icon, color: category.color },
      create: category,
    });
  }
  console.log(`[Seed] ${DEFAULT_CATEGORIES.length} categorías base listas`);
}

main()
  .catch((error) => {
    console.error('[Seed] Error al cargar las categorías:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
