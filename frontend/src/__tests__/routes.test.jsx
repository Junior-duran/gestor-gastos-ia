import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { fetchCurrentUser } from '../services/auth';

vi.mock('../services/auth', () => ({
  TOKEN_KEY: 'token',
  loginRequest: vi.fn(),
  registerRequest: vi.fn(),
  fetchCurrentUser: vi.fn(),
}));

vi.mock('../services/finance', () => ({
  listCategories: vi.fn().mockResolvedValue([]),
  listExpenses: vi.fn().mockResolvedValue({
    expenses: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
  }),
}));

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('rutas protegidas', () => {
  it('envía al login cuando no hay sesión', () => {
    renderAt('/gastos');

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('muestra la página pedida cuando el token guardado es válido', async () => {
    localStorage.setItem('token', 'token-valido');
    vi.mocked(fetchCurrentUser).mockResolvedValue({
      id: 'u1',
      name: 'Ana Pérez',
      email: 'ana@correo.com',
    });

    renderAt('/gastos');

    expect(await screen.findByRole('heading', { name: 'Gastos', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Ana Pérez')).toBeInTheDocument();
    expect(await screen.findByText('No hay gastos para mostrar')).toBeInTheDocument();
  });

  it('cierra la sesión si el token guardado ya no es válido', async () => {
    localStorage.setItem('token', 'token-vencido');
    vi.mocked(fetchCurrentUser).mockRejectedValue({ response: { status: 401 } });

    renderAt('/');

    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
