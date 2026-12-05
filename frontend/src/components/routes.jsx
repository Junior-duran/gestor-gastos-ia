import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './ui';

function CheckingSession() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900">
      <Spinner label="Verificando sesión…" />
    </div>
  );
}

// Solo para usuarios con sesión; si no, envía a /login recordando a dónde iba.
export function ProtectedRoute() {
  const { isAuthenticated, isChecking } = useAuth();
  const location = useLocation();

  if (isChecking) return <CheckingSession />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

// Login y registro: si ya hay sesión, va directo al resumen.
export function PublicOnlyRoute() {
  const { isAuthenticated, isChecking } = useAuth();

  if (isChecking) return <CheckingSession />;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}
