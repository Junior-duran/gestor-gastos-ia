import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';
import { loginRequest } from '../services/auth';

vi.mock('../services/auth', () => ({
  TOKEN_KEY: 'token',
  loginRequest: vi.fn(),
  registerRequest: vi.fn(),
  fetchCurrentUser: vi.fn(),
}));

function renderLogin() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Pantalla de inicio</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

function fillAndSubmit(email, password) {
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.mocked(loginRequest).mockReset();
  });

  it('inicia sesión, guarda el token y lleva al inicio', async () => {
    vi.mocked(loginRequest).mockResolvedValue({
      token: 'token-de-prueba',
      user: { id: 'u1', name: 'Ana', email: 'ana@correo.com' },
    });
    renderLogin();

    fillAndSubmit('  ana@correo.com ', 'claveSegura1');

    expect(await screen.findByText('Pantalla de inicio')).toBeInTheDocument();
    expect(loginRequest).toHaveBeenCalledWith({
      email: 'ana@correo.com',
      password: 'claveSegura1',
    });
    expect(localStorage.getItem('token')).toBe('token-de-prueba');
  });

  it('muestra el mensaje del servidor cuando las credenciales son incorrectas', async () => {
    vi.mocked(loginRequest).mockRejectedValue({
      response: { status: 401, data: { error: { message: 'Correo o contraseña incorrectos' } } },
    });
    renderLogin();

    fillAndSubmit('ana@correo.com', 'otraClave');

    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('pide correo y contraseña antes de llamar a la API', () => {
    renderLogin();

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa tu correo y tu contraseña.');
    expect(loginRequest).not.toHaveBeenCalled();
  });
});
