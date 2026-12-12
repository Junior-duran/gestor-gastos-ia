import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ExpenseForm from '../components/expenses/ExpenseForm';
import { classifyExpense, readReceipt } from '../services/ai';

vi.mock('../services/ai', async (importOriginal) => ({
  ...(await importOriginal()),
  classifyExpense: vi.fn(),
  readReceipt: vi.fn(),
}));

const categories = [
  { id: 'cat-1', name: 'Alimentación' },
  { id: 'cat-2', name: 'Transporte' },
];
const receipt = {
  merchant: 'Supermercado El Ejemplo',
  date: '2026-11-28',
  amount: 1486.8,
  currency: 'DOP',
  category: 'Alimentación',
};

const uploadReceipt = (type = 'image/jpeg') =>
  fireEvent.change(screen.getByLabelText('Foto del ticket'), {
    target: { files: [new File(['x'], 'ticket', { type })] },
  });

describe('Asistente de IA del formulario de gastos', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    render(<ExpenseForm categories={categories} onSubmit={vi.fn()} onCancel={vi.fn()} />);
  });

  it('selecciona la categoría sugerida por la IA', async () => {
    vi.mocked(classifyExpense).mockResolvedValue({ category: 'Transporte', confidence: 0.95 });
    const button = screen.getByRole('button', { name: 'Sugerir categoría' });
    expect(button).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Descripción'), { target: { value: 'Gasolina' } });
    fireEvent.click(button);

    expect(await screen.findByText(/Transporte \(95 % de confianza\)/)).toBeInTheDocument();
    expect(screen.getByLabelText('Categoría')).toHaveValue('cat-2');
    expect(classifyExpense).toHaveBeenCalledWith(
      expect.objectContaining({
        description: 'Gasolina',
        categories: ['Alimentación', 'Transporte'],
      })
    );
  });

  it('rellena el formulario con los datos del ticket', async () => {
    vi.mocked(readReceipt).mockResolvedValue(receipt);
    uploadReceipt();

    expect(await screen.findByText(/Ticket leído/)).toBeInTheDocument();
    expect(screen.getByLabelText('Monto (RD$)')).toHaveValue(1486.8);
    expect(screen.getByLabelText('Fecha')).toHaveValue('2026-11-28');
    expect(screen.getByLabelText('Comercio (opcional)')).toHaveValue('Supermercado El Ejemplo');
    expect(screen.getByLabelText('Descripción')).toHaveValue('Compra en Supermercado El Ejemplo');
    expect(screen.getByLabelText('Categoría')).toHaveValue('cat-1');
  });

  it('no copia como RD$ el monto de un ticket en otra moneda', async () => {
    vi.mocked(readReceipt).mockResolvedValue({ ...receipt, amount: 20, currency: 'USD' });
    uploadReceipt();

    expect(await screen.findByText(/El ticket está en USD \(20\)/)).toBeInTheDocument();
    expect(screen.getByLabelText('Monto (RD$)')).toHaveValue(null);
  });

  it('muestra el error de la API y no llama a la IA con archivos no válidos', async () => {
    uploadReceipt('application/pdf');
    expect(screen.getByRole('alert')).toHaveTextContent('Formato no soportado');
    expect(readReceipt).not.toHaveBeenCalled();

    vi.mocked(readReceipt).mockRejectedValue({
      response: { data: { error: { message: 'No se pudo conectar con Ollama' } } },
    });
    uploadReceipt();
    expect(await screen.findByText('No se pudo conectar con Ollama')).toBeInTheDocument();
  });
});
