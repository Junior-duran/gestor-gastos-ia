import { useState } from 'react';
import { Alert, Button, Field } from '../ui';
import { getErrorMessage, getFieldErrors } from '../../services/apiError';

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

export function validateBudgetForm(values) {
  const errors = {};
  const amount = String(values.amount).trim();
  if (!AMOUNT_PATTERN.test(amount) || Number(amount) <= 0) {
    errors.amount = 'Ingresa un monto mayor que 0 con hasta 2 decimales';
  }
  if (!values.categoryId) errors.categoryId = 'Selecciona una categoría';
  return errors;
}

// Con `status` edita solo el monto de un presupuesto existente; sin él, crea uno nuevo.
export default function BudgetForm({ categories, status, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    categoryId: status?.category.id || '',
    amount: status ? String(status.budget) : '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (event) => setValues({ ...values, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    const formErrors = validateBudgetForm(values);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({ categoryId: values.categoryId, amount: Number(values.amount) });
    } catch (requestError) {
      setErrors(getFieldErrors(requestError));
      setServerError(getErrorMessage(requestError));
      setSubmitting(false);
    }
  }

  const options = status ? [status.category] : categories;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field
        as="select"
        label="Categoría"
        name="categoryId"
        value={values.categoryId}
        onChange={updateField}
        error={errors.categoryId}
        disabled={Boolean(status)}
      >
        <option value="">Selecciona una categoría</option>
        {options.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </Field>
      <Field
        label="Monto límite del mes (RD$)"
        name="amount"
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        value={values.amount}
        onChange={updateField}
        error={errors.amount}
      />
      <Alert>{serverError}</Alert>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting}>
          {status ? 'Guardar cambios' : 'Crear presupuesto'}
        </Button>
      </div>
    </form>
  );
}
