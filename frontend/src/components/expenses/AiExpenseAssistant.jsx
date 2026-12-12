import { useRef, useState } from 'react';
import { Camera, Sparkles } from 'lucide-react';
import { Alert, Button } from '../ui';
import {
  classifyExpense,
  readReceipt,
  RECEIPT_TYPES,
  validateReceiptFile,
} from '../../services/ai';
import { getErrorMessage } from '../../services/apiError';

const LOCAL_CURRENCY = 'DOP';
const MAX_MERCHANT_LENGTH = 120;

// La IA responde con el nombre de la categoría y el formulario trabaja con su id.
export function findCategoryId(categories, name) {
  return categories.find((category) => category.name === name)?.id || '';
}

// Convierte la respuesta de /api/ai/receipt en campos del formulario; omite lo que no se pudo leer.
export function receiptToValues(receipt, categories) {
  const values = {};
  if (receipt.amount > 0 && receipt.currency === LOCAL_CURRENCY) {
    values.amount = String(Math.round(receipt.amount * 100) / 100);
  }
  if (receipt.merchant) {
    values.merchant = receipt.merchant.slice(0, MAX_MERCHANT_LENGTH);
    values.description = `Compra en ${values.merchant}`;
  }
  if (receipt.date) values.date = receipt.date;
  const categoryId = findCategoryId(categories, receipt.category);
  if (categoryId) values.categoryId = categoryId;
  return values;
}

function receiptNotice(receipt) {
  if (receipt.amount > 0 && receipt.currency !== LOCAL_CURRENCY) {
    return `El ticket está en ${receipt.currency} (${receipt.amount}). Escribe el monto en RD$.`;
  }
  if (!receipt.amount) return 'No se pudo leer el monto del ticket. Escríbelo a mano.';
  return 'Ticket leído. Revisa los datos antes de guardar.';
}

export default function AiExpenseAssistant({ values, categories, onApply }) {
  const fileInput = useRef(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function run(task, action) {
    setBusy(task);
    setError('');
    setNotice('');
    try {
      setNotice(await action());
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, 'La IA no pudo responder. Completa los datos a mano.')
      );
    } finally {
      setBusy('');
    }
  }

  const categoryNames = categories.map((category) => category.name);

  function handleReceipt(event) {
    const [file] = event.target.files;
    event.target.value = ''; // permite volver a elegir la misma foto
    if (!file) return;
    const fileError = validateReceiptFile(file);
    if (fileError) {
      setNotice('');
      setError(fileError);
      return;
    }
    run('receipt', async () => {
      const receipt = await readReceipt(file, categoryNames);
      onApply(receiptToValues(receipt, categories));
      return receiptNotice(receipt);
    });
  }

  function handleClassify() {
    run('classify', async () => {
      const result = await classifyExpense({ ...values, categories: categoryNames });
      const categoryId = findCategoryId(categories, result.category);
      if (!categoryId) return 'La IA no encontró una categoría adecuada. Elígela a mano.';
      onApply({ categoryId });
      return `Categoría sugerida: ${result.category} (${Math.round(result.confidence * 100)} % de confianza).`;
    });
  }

  return (
    <section
      aria-label="Asistente de IA"
      className="space-y-3 rounded-lg border border-white/10 bg-white/5 p-3"
    >
      <div className="flex flex-wrap gap-2">
        <input
          ref={fileInput}
          type="file"
          accept={RECEIPT_TYPES.join(',')}
          aria-label="Foto del ticket"
          className="hidden"
          onChange={handleReceipt}
        />
        <Button
          variant="secondary"
          loading={busy === 'receipt'}
          disabled={Boolean(busy)}
          onClick={() => fileInput.current.click()}
        >
          {busy !== 'receipt' && <Camera className="h-4 w-4" aria-hidden="true" />}
          Leer ticket
        </Button>
        <Button
          variant="secondary"
          loading={busy === 'classify'}
          disabled={Boolean(busy) || !values.description.trim()}
          onClick={handleClassify}
        >
          {busy !== 'classify' && <Sparkles className="h-4 w-4" aria-hidden="true" />}
          Sugerir categoría
        </Button>
      </div>
      <p role="status" className="text-xs text-zinc-400">
        {busy
          ? 'La IA local está trabajando; puede tardar hasta 90 segundos.'
          : notice || 'Sube la foto de un ticket o escribe la descripción y pide una categoría.'}
      </p>
      <Alert>{error}</Alert>
    </section>
  );
}
