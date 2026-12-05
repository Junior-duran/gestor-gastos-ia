import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ExpenseForm from '../components/expenses/ExpenseForm';

const categories = [
  { id: 'cat-1', name: 'Alimentación' },
  { id: 'cat-2', name: 'Transporte' },
];

function renderForm(props = {}) {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  render(<ExpenseForm categories={categories} onSubmit={onSubmit} onCancel={vi.fn()} {...props} />);
  return onSubmit;
}

const change = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('ExpenseForm', () => {
  it('muestra los errores de validación y no envía el formulario', () => {
    const onSubmit = renderForm();

    change('Monto (RD$)', '10.555');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar gasto' }));

    expect(screen.getByText('Ingresa un monto mayor que 0 con hasta 2 decimales')).toBeVisible();
    expect(screen.getByText('La descripción es obligatoria')).toBeVisible();
    expect(screen.getByLabelText('Categoría')).toHaveAccessibleDescription(
      'Selecciona una categoría'
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('envía los datos limpios con el monto como número', async () => {
    const onSubmit = renderForm();

    change('Monto (RD$)', '250.5');
    change('Fecha', '2026-11-10');
    change('Descripción', '  Compra semanal  ');
    change('Comercio (opcional)', '   ');
    change('Categoría', 'cat-1');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar gasto' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        amount: 250.5,
        description: 'Compra semanal',
        merchant: null,
        date: '2026-11-10',
        categoryId: 'cat-1',
      })
    );
  });

  it('carga los datos del gasto al editar, con la fecha en UTC', () => {
    renderForm({
      expense: {
        id: 'exp-1',
        amount: 99.9,
        description: 'Pasaje',
        merchant: 'Metro',
        date: '2026-11-10T00:00:00.000Z',
        categoryId: 'cat-2',
      },
    });

    expect(screen.getByLabelText('Monto (RD$)')).toHaveValue(99.9);
    expect(screen.getByLabelText('Fecha')).toHaveValue('2026-11-10');
    expect(screen.getByLabelText('Categoría')).toHaveValue('cat-2');
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeInTheDocument();
  });

  it('muestra los errores que devuelve el servidor', async () => {
    const onSubmit = vi.fn().mockRejectedValue({
      response: {
        data: {
          error: {
            message: 'Datos inválidos',
            details: { categoryId: 'La categoría no existe' },
          },
        },
      },
    });
    renderForm({ onSubmit });

    change('Monto (RD$)', '10');
    change('Descripción', 'Algo');
    change('Categoría', 'cat-1');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar gasto' }));

    expect(await screen.findByText('La categoría no existe')).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('Datos inválidos');
  });
});
