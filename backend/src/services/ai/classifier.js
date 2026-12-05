const { FALLBACK_CATEGORY, matchCategory, describeCategory } = require('./categories');

function buildClassificationMessages({ description, amount, merchant }, categories) {
  const details = [`Descripción: ${description}`];
  if (merchant) details.push(`Comercio: ${merchant}`);
  if (amount !== undefined) details.push(`Monto: ${amount}`);

  return [
    {
      role: 'system',
      content:
        'Eres un asistente de finanzas personales. Clasifica el gasto en una sola de estas ' +
        `categorías: ${categories.map(describeCategory).join('; ')}. ` +
        'Responde solo con JSON con las claves "category" y "confidence" (número de 0 a 1).',
    },
    { role: 'user', content: details.join('\n') },
  ];
}

function classificationSchema(categories) {
  return {
    type: 'object',
    properties: {
      category: { type: 'string', enum: categories },
      confidence: { type: 'number' },
    },
    required: ['category', 'confidence'],
  };
}

function parseClassification(content, categories) {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    return { category: FALLBACK_CATEGORY, confidence: 0 };
  }

  const category = matchCategory(data.category, categories);
  if (!category) return { category: FALLBACK_CATEGORY, confidence: 0 };

  const confidence = Number(data.confidence);
  return {
    category,
    confidence: Number.isFinite(confidence) ? Math.min(Math.max(confidence, 0), 1) : 0,
  };
}

module.exports = { buildClassificationMessages, classificationSchema, parseClassification };
