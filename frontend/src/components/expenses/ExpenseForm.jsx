import { useState } from 'react';
import AiExpenseAssistant from './AiExpenseAssistant';
import { Alert, Button, Field } from '../ui';
import { getErrorMessage, getFieldErrors } from '../../services/apiError';
import { toDateInput, todayInput } from '../../lib/format';

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;
const MAX_DESCRIPTION_LENGTH = 255;
const MAX_MERCHANT_LENGTH = 120;

export function validateExpenseForm(values) {
  const errors = {};
  const amount = String(values.amount).trim();
  if (!AMOUNT_PATTERN.test(amount) || Number(amount) <= 0) {
    errors.amount = 'Ingresa un monto mayor que 0 con hasta 2 decimales';
  }
  const description = values.description.trim();
  if (!description) {
    errors.description = 'La descripción es obligatoria';
  } else if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Máximo ${MAX_DESCRIPTION_LENGTH} caracteres`;
  }
  if (values.merchant.trim().length > MAX_MERCHANT_LENGTH) {
    errors.merchant = `Máximo ${MAX_MERCHANT_LENGTH} caracteres`;
  }
  if (!values.date) errors.date = 'La fecha es obligatoria';
  if (!values.categoryId) errors.categoryId = 'Selecciona una categoría';
  return errors;
}

function initialValues(expense) {
  if (!expense) {
    return { amount: '', description: '', merchant: '', date: todayInput(), categoryId: '' };
  }
  return {
    amount: String(expense.amount),
    description: expense.description,
    merchant: expense.merchant || '',
    date: toDateInput(expense.date),
    categoryId: expense.categoryId,
  };
}

export default function ExpenseForm({ categories, expense, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => initialValues(expense));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Forma funcional: la respuesta de la IA puede llegar mientras el usuario sigue escribiendo.
  const applyValues = (changes) => setValues((previous) => ({ ...previous, ...changes }));
  const updateField = ({ target }) => applyValues({ [target.name]: target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    const formErrors = validateExpenseForm(values);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        amount: Number(values.amount),
        description: values.description.trim(),
        merchant: values.merchant.trim() || null,
        date: values.date,
        categoryId: values.categoryId,
      });
    } catch (requestError) {
      setErrors(getFieldErrors(requestError));
      setServerError(getErrorMessage(requestError));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <AiExpenseAssistant values={values} categories={categories} onApply={applyValues} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Monto (RD$)"
          name="amount"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={values.amount}
          onChange={updateField}
          error={errors.amount}
        />
        <Field
          label="Fecha"
          name="date"
          type="date"
          value={values.date}
          onChange={updateField}
          error={errors.date}
        />
      </div>
      <Field
        label="Descripción"
        name="description"
        value={values.description}
        onChange={updateField}
        error={errors.description}
      />
      <Field
        label="Comercio (opcional)"
        name="merchant"
        value={values.merchant}
        onChange={updateField}
        error={errors.merchant}
      />
      <Field
        as="select"
        label="Categoría"
        name="categoryId"
        value={values.categoryId}
        onChange={updateField}
        error={errors.categoryId}
      >
        <option value="">Selecciona una categoría</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </Field>
      <Alert>{serverError}</Alert>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting}>
          {expense ? 'Guardar cambios' : 'Registrar gasto'}
        </Button>
      </div>
    </form>
  );
}
