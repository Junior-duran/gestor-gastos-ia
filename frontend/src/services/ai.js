import api from './api';

// Límites de POST /api/ai/classify y POST /api/ai/receipt.
const MAX_CLASSIFY_MERCHANT = 100;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// 503 también trae el detalle del estado (Ollama apagado o modelos sin instalar).
export async function getAiStatus() {
  const { data } = await api.get('/ai/status', {
    validateStatus: (status) => status === 200 || status === 503,
  });
  return data;
}

// La API rechaza merchant nulo y montos vacíos: solo se envían los campos con valor.
export async function classifyExpense({ description, merchant, amount, categories }) {
  const payload = { description: description.trim() };
  const cleanMerchant = merchant?.trim().slice(0, MAX_CLASSIFY_MERCHANT);
  if (cleanMerchant) payload.merchant = cleanMerchant;
  if (Number(amount) > 0) payload.amount = Number(amount);
  if (categories?.length) payload.categories = categories;
  const { data } = await api.post('/ai/classify', payload);
  return data;
}

// Devuelve el motivo por el que la API rechazaría la foto, o '' si es válida.
export function validateReceiptFile(file) {
  if (!RECEIPT_TYPES.includes(file.type)) return 'Formato no soportado. Usa JPG, PNG o WEBP.';
  if (file.size > MAX_IMAGE_BYTES) return 'La imagen no puede superar 5 MB.';
  return '';
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function readReceipt(file, categories) {
  const payload = { image: await readAsDataUrl(file) };
  if (categories?.length) payload.categories = categories;
  const { data } = await api.post('/ai/receipt', payload);
  return data;
}

export async function getAiSummary({ month, year }) {
  const { data } = await api.get('/ai/summary', { params: { month, year } });
  return data;
}
