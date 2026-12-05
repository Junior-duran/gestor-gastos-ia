import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, LogOut, PiggyBank, Receipt, Wallet } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/gastos', label: 'Gastos', icon: Receipt },
  { to: '/presupuestos', label: 'Presupuestos', icon: PiggyBank },
];

function navClass({ isActive }) {
  const base = 'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition';
  return isActive
    ? `${base} bg-emerald-500/10 text-emerald-300 shadow-[inset_3px_0_0_#10B981]`
    : `${base} text-slate-400 hover:bg-slate-800 hover:text-slate-100`;
}

export default function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 md:flex">
      <aside className="flex flex-col border-b border-slate-800 bg-slate-900 p-4 md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-slate-950">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold">Gestor de Gastos</span>
        </div>

        <nav aria-label="Principal" className="flex gap-1 md:flex-col">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={navClass}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 border-t border-slate-800 pt-4 md:mt-auto">
          <p className="truncate px-3 text-sm font-medium text-slate-200">{user?.name}</p>
          <p className="truncate px-3 text-xs text-slate-500">{user?.email}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
        <Outlet />
      </main>
    </div>
  );
}
