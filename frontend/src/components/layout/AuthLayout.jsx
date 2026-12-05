import { Wallet } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-10 text-slate-100">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
            <Wallet className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-bold tracking-tight">
            Gestor de Gastos con Inteligencia Artificial
          </h1>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-800/40 p-6 shadow-xl">
          <h2 className="mb-5 text-lg font-semibold">{title}</h2>
          {children}
        </section>

        {footer && <p className="mt-6 text-center text-sm text-slate-400">{footer}</p>}
      </div>
    </div>
  );
}
