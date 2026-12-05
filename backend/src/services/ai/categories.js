const DEFAULT_CATEGORIES = [
  'Alimentación',
  'Transporte',
  'Vivienda',
  'Servicios',
  'Salud',
  'Educación',
  'Entretenimiento',
  'Compras',
  'Otros',
];

const FALLBACK_CATEGORY = 'Otros';

const CATEGORY_HINTS = {
  Alimentación: 'supermercado, colmado, restaurantes, comida',
  Transporte: 'combustible, pasajes, taxi, peajes',
  Vivienda: 'alquiler, hipoteca, reparaciones del hogar',
  Servicios: 'luz, agua, internet, teléfono',
  Salud: 'médico, farmacia, seguro médico',
  Educación: 'colegiatura, libros, cursos',
  Entretenimiento: 'streaming, cine, salidas',
  Compras: 'ropa, tecnología, artículos personales',
};

function describeCategory(category) {
  const hint = CATEGORY_HINTS[category];
  return hint ? `${category} (${hint})` : category;
}

function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();
}

function matchCategory(name, categories) {
  if (typeof name !== 'string') return null;
  const wanted = normalize(name);
  return categories.find((category) => normalize(category) === wanted) || null;
}

module.exports = { DEFAULT_CATEGORIES, FALLBACK_CATEGORY, matchCategory, describeCategory };
