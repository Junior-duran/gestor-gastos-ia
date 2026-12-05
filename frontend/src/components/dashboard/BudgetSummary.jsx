import { Link } from 'react-router-dom';
import { formatCompact } from '../../lib/format';

const VISIBLE_BUDGETS = 5;

const short = (value) => formatCompact(value).replace(/\s/g, '');

// Presupuestos del mes en formato compacto: "18k / 18k (100%)". Solo lo excedido va en rojo.
export default function BudgetSummary({ budgets, totals }) {
  const visible = budgets.slice(0, VISIBLE_BUDGETS);
  const totalUsage = totals.budget > 0 ? Math.round((totals.spent / totals.budget) * 100) : 0;

  return (
    <section className="rounded-xl border border-white/10 bg-[#121215] p-5">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-zinc-100">Presupuestos del mes</h2>
        {budgets.length > 0 && (
          <span className="text-xs tabular-nums text-zinc-400">{totalUsage}% total</span>
        )}
      </header>

      {budgets.length === 0 ? (
        <p className="text-sm text-zinc-400">
          No hay presupuestos este mes.{' '}
          <Link to="/presupuestos" className="font-medium text-zinc-100 hover:text-white">
            Definir presupuestos
          </Link>
        </p>
      ) : (
        <ul className="space-y-4">
          {visible.map((status) => {
            const usage = Math.round(status.percentage);
            const critical = status.exceeded || usage >= 100;
            return (
              <li key={status.budgetId} className="text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-zinc-100">{status.category.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-zinc-400">
                    {short(status.spent)} / {short(status.budget)} ({usage}%)
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"
                  role="progressbar"
                  aria-label={`Presupuesto de ${status.category.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(usage, 100)}
                >
                  <div
                    className={`h-full rounded-full ${critical ? 'bg-red-500' : 'bg-zinc-500'}`}
                    style={{ width: `${Math.min(usage, 100)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {budgets.length > VISIBLE_BUDGETS && (
        <Link
          to="/presupuestos"
          className="mt-4 inline-block text-xs font-medium text-zinc-400 hover:text-white"
        >
          Ver los {budgets.length} presupuestos
        </Link>
      )}
    </section>
  );
}
