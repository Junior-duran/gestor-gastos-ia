import { ChartColumn, DollarSign, PiggyBank, Receipt } from 'lucide-react';

const FEATURES = [
  { icon: Receipt, text: 'Registra tus gastos por categoría y fecha.' },
  { icon: PiggyBank, text: 'Define un presupuesto mensual para cada categoría.' },
  { icon: ChartColumn, text: 'Revisa tus gastos por mes y por categoría.' },
];

function Logo({ className = '' }) {
  return (
    <span
      className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white text-zinc-950 ${className}`}
    >
      <DollarSign className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

function BrandPanel() {
  return (
    <aside className="hidden border-r border-white/10 bg-[#121215] p-12 lg:flex lg:flex-col lg:justify-between">
      <div className="flex items-center gap-3">
        <Logo />
        <span className="text-base font-semibold text-zinc-100">Gestor de Gastos</span>
      </div>

      <div className="max-w-md">
        <p className="text-4xl font-semibold leading-tight tracking-tight text-white">
          Tus gastos y presupuestos, en un solo lugar.
        </p>
        <ul className="mt-8 space-y-4">
          {FEATURES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-zinc-300">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-zinc-500">
        Proyecto final · Gestión de Configuración de Software I · UCE
      </p>
    </aside>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 lg:grid lg:grid-cols-2">
      <BrandPanel />

      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <Logo className="mx-auto mb-4 lg:hidden" />
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Gestor de Gastos con Inteligencia Artificial
            </h1>
            <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>
          </div>

          <section className="rounded-xl border border-white/10 bg-[#121215] p-6">
            <h2 className="mb-5 text-lg font-semibold text-white">{title}</h2>
            {children}
          </section>

          {footer && (
            <p className="mt-6 text-center text-sm text-zinc-400 lg:text-left">{footer}</p>
          )}
        </div>
      </div>
    </div>
  );
}
