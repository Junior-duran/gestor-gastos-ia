import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../services/api';
import {
  classifyExpense,
  getAiStatus,
  getAiSummary,
  readReceipt,
  validateReceiptFile,
} from '../services/ai';

describe('services/ai', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('clasifica sin enviar el comercio ni el monto cuando están vacíos', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: { category: 'Transporte' } });

    await classifyExpense({ description: ' Gasolina ', merchant: '', amount: '' });

    expect(post).toHaveBeenCalledWith('/ai/classify', { description: 'Gasolina' });
  });

  it('clasifica con el monto como número y el comercio dentro del límite de la API', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: {} });

    await classifyExpense({
      description: 'Gasolina',
      merchant: 'a'.repeat(120),
      amount: '1500.50',
      categories: ['Transporte'],
    });

    expect(post).toHaveBeenCalledWith('/ai/classify', {
      description: 'Gasolina',
      merchant: 'a'.repeat(100),
      amount: 1500.5,
      categories: ['Transporte'],
    });
  });

  it('envía la foto del ticket como data URL en base64', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: {} });

    await readReceipt(new File(['abc'], 'ticket.png', { type: 'image/png' }), ['Otros']);

    expect(post).toHaveBeenCalledWith('/ai/receipt', {
      image: 'data:image/png;base64,YWJj',
      categories: ['Otros'],
    });
  });

  it('pide el resumen del período y acepta el 503 del estado', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ data: { ready: false } });

    await getAiSummary({ month: 12, year: 2026 });
    expect(get).toHaveBeenCalledWith('/ai/summary', { params: { month: 12, year: 2026 } });

    expect(await getAiStatus()).toEqual({ ready: false });
    const { validateStatus } = get.mock.calls[1][1];
    expect([200, 503, 401, 500].map(validateStatus)).toEqual([true, true, false, false]);
  });

  it('rechaza formatos no soportados y fotos de más de 5 MB', () => {
    expect(validateReceiptFile({ type: 'application/pdf', size: 10 })).toMatch(/Formato/);
    expect(validateReceiptFile({ type: 'image/png', size: 5 * 1024 * 1024 + 1 })).toMatch(/5 MB/);
    expect(validateReceiptFile({ type: 'image/png', size: 5 * 1024 * 1024 })).toBe('');
  });
});
