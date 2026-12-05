import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { fetchCurrentUser, loginRequest, registerRequest, TOKEN_KEY } from '../services/auth';

const AuthContext = createContext(null);
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register'];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isChecking, setIsChecking] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  // Al abrir la app con un token guardado, se valida contra /auth/me.
  useEffect(() => {
    if (!isChecking) return undefined;
    let active = true;
    fetchCurrentUser()
      .then((current) => active && setUser(current))
      .catch(() => active && logout())
      .finally(() => active && setIsChecking(false));
    return () => {
      active = false;
    };
  }, [isChecking, logout]);

  // Si el token vence mientras se usa la app, se cierra la sesión.
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const isAuthEndpoint = AUTH_ENDPOINTS.includes(error?.config?.url);
        if (error?.response?.status === 401 && !isAuthEndpoint) logout();
        return Promise.reject(error);
      }
    );
    return () => api.interceptors.response.eject(interceptor);
  }, [logout]);

  const startSession = useCallback(({ token, user: sessionUser }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(sessionUser);
  }, []);

  const login = useCallback(
    async (credentials) => startSession(await loginRequest(credentials)),
    [startSession]
  );

  const register = useCallback(
    async (payload) => startSession(await registerRequest(payload)),
    [startSession]
  );

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), isChecking, login, register, logout }),
    [user, isChecking, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
