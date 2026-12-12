import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import DashboardPage from '../pages/DashboardPage';
import { formatMoney } from '../lib/format';
import {
  getBudgetStatus,
  getCategoryReport,
  getMonthlyReport,
  listExpenses,
} from '../services/finance';

vi.mock('../services/finance', () => ({
  getMonthlyReport: vi.fn(),
  getCategoryReport: vi.fn(),
  getBudgetStatus: vi.fn(),
  listExpenses: vi.fn(),
}));

vi.mock('../services/ai', () => ({
  getAiStatus: vi.fn().mockResolvedValue({ reachable: true, ready: true }),
  getAiSummary: vi.fn(),
}));

// jsdom no tiene medidas de layout: se da un tamaño fijo a los gráficos.
vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => (
      <div style={{ width: 600, height: 300 }}>{children}</div>
    ),
  };
});

const alimentacion = { id: 'c1', name: 'Alimentación', icon: 'ShoppingBasket', color: '#16A34A' };

describe('DashboardPage', () => {
  it('muestra los totales del mes y el estado de los presupuestos', async () => {
    vi.mocked(getMonthlyReport).mockResolvedValue({
      year: 2026,
      months: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, total: i === 10 ? 1500 : 0 })),
      total: 1500,
    });
    vi.mocked(getCategoryReport).mockResolvedValue({
      categories: [{ ...alimentacion, total: 1500, count: 3 }],
      total: 1500,
    });
    vi.mocked(getBudgetStatus).mockResolvedValue({
      budgets: [
        {
          budgetId: 'b1',
          category: alimentacion,
          budget: 1000,
          spent: 1500,
          remaining: -500,
          percentage: 150,
          exceeded: true,
        },
      ],
      totals: { budget: 1000, spent: 1500, remaining: -500 },
    });
    vi.mocked(listExpenses).mockResolvedValue({
      expenses: [
        {
          id: 'e1',
          description: 'Supermercado',
          amount: 250,
          date: '2026-12-02T00:00:00.000Z',
          category: alimentacion,
        },
      ],
      pagination: { page: 1, limit: 5, total: 1, totalPages: 1 },
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Gastado este mes')).toBeInTheDocument();
    expect(screen.getAllByText(formatMoney(1500)).length).toBeGreaterThan(0);
    expect(screen.getByText(formatMoney(-500))).toBeInTheDocument();
    expect(screen.getByText('Excedido')).toBeInTheDocument();
    expect(screen.getByText('1 categoría')).toBeInTheDocument();
    expect(screen.getByText(/\(150%\)/)).toBeInTheDocument();
    expect(
      screen.getByRole('progressbar', { name: 'Presupuesto de Alimentación' })
    ).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByText('Supermercado')).toBeInTheDocument();
    expect(screen.getByText(`-${formatMoney(250)}`)).toBeInTheDocument();
    expect(listExpenses).toHaveBeenCalledWith(expect.objectContaining({ page: 1, limit: 5 }));
  });

  it('muestra un mensaje y permite reintentar si falla la carga', async () => {
    vi.mocked(getMonthlyReport).mockRejectedValue({
      response: { data: { error: { message: 'Error interno del servidor' } } },
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Error interno del servidor');
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});
