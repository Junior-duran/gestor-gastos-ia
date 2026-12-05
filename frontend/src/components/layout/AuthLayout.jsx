import { ChartPie, PiggyBank, Receipt, Wallet } from 'lucide-react';

const FEATURES = [
  { icon: Receipt, text: 'Registra tus gastos por categoría y fecha.' },
  { icon: PiggyBank, text: 'Define un presupuesto mensual para cada categoría.' },
  { icon: ChartPie, text: 'Revisa tus gastos por mes y por categoría en gráficos.' },
];

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-800 p-12 text-slate-950 lg:flex lg:flex-col lg:justify-between">
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-500/30 blur-3xl" />
      <div className="relative flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950 text-emerald-400">
          <Wallet className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="text-lg font-bold">Gestor de Gastos</span>
      </div>

      <div className="relative max-w-md">
        <p className="text-4xl font-bold leading-tight tracking-tight">
          Tus gastos y presupuestos, en un solo lugar.
        </p>
        <ul className="mt-8 space-y-4">
          {FEATURES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-base font-medium">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-950/15">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-sm text-emerald-950/70">
        Proyecto final · Gestión de Configuración de Software I · UCE
      </p>
    </aside>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 lg:grid lg:grid-cols-2">
      <BrandPanel />

      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 lg:hidden">
              <Wallet className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight">
              Gestor de Gastos con Inteligencia Artificial
            </h1>
            <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          </div>

          <section className="rounded-2xl border border-slate-800 bg-slate-800/40 p-6 shadow-xl shadow-slate-950/40">
            <h2 className="mb-5 text-lg font-semibold">{title}</h2>
            {children}
          </section>

          {footer && (
            <p className="mt-6 text-center text-sm text-slate-400 lg:text-left">{footer}</p>
          )}
        </div>
      </div>
    </div>
  );
}
