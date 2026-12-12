import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AiSummaryCard from '../components/dashboard/AiSummaryCard';
import { getAiStatus, getAiSummary } from '../services/ai';

vi.mock('../services/ai', () => ({ getAiStatus: vi.fn(), getAiSummary: vi.fn() }));

const period = { month: 12, year: 2026 };
const report = {
  summary: 'En diciembre de 2026 gastaste RD$ 100.00.',
  alerts: [{ category: 'Transporte', level: 'exceeded', message: 'Superaste el presupuesto.' }],
  recommendations: ['Comparte viajes.'],
};

describe('AiSummaryCard', () => {
  it('genera el resumen del período solo cuando el usuario lo pide', async () => {
    vi.mocked(getAiStatus).mockResolvedValue({ reachable: true, ready: true });
    vi.mocked(getAiSummary).mockResolvedValue(report);
    render(<AiSummaryCard period={period} />);

    expect(await screen.findByText('IA lista')).toBeInTheDocument();
    expect(getAiSummary).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Generar resumen' }));

    expect(await screen.findByText(report.summary)).toBeInTheDocument();
    expect(screen.getByText('Superaste el presupuesto.')).toBeInTheDocument();
    expect(screen.getByText('Comparte viajes.')).toBeInTheDocument();
    expect(getAiSummary).toHaveBeenCalledWith(period);
  });

  it('indica el modelo que falta y conserva el resumen si Ollama falla', async () => {
    vi.mocked(getAiStatus).mockResolvedValue({
      reachable: true,
      ready: false,
      models: {
        text: { name: 'llama3.2', installed: true },
        vision: { name: 'qwen2.5vl:3b', installed: false },
      },
    });
    vi.mocked(getAiSummary).mockResolvedValue({
      ...report,
      recommendations: [],
      aiError: 'Ollama apagado',
    });
    render(<AiSummaryCard period={period} />);

    expect(await screen.findByText('Falta instalar: qwen2.5vl:3b')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Generar resumen' }));
    expect(await screen.findByText(report.summary)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Ollama apagado');
  });
});
