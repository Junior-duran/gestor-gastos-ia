import { Link } from 'react-router-dom';
import { formatDate, formatMoney } from '../../lib/format';

// Últimos gastos registrados en el mes seleccionado.
export default function RecentExpenses({ expenses }) {
  return (
    <section className="rounded-xl border border-white/10 bg-[#121215] p-5">
      <header className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-zinc-100">Últimos movimientos</h2>
        <Link to="/gastos" className="text-xs font-medium text-zinc-400 hover:text-white">
          Ver todos
        </Link>
      </header>

      {expenses.length === 0 ? (
        <p className="py-6 text-sm text-zinc-400">No hay gastos registrados este mes.</p>
      ) : (
        <ul className="divide-y divide-white/[0.06]">
          {expenses.map((expense) => (
            <li key={expense.id} className="flex items-center justify-between gap-4 py-3">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="truncate text-sm font-semibold text-zinc-100">
                  {expense.description}
                </span>
                <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[11px] text-zinc-400">
                  {expense.category?.name}
                </span>
                <span className="text-xs tabular-nums text-zinc-500">
                  {formatDate(expense.date)}
                </span>
              </div>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-zinc-100">
                -{formatMoney(expense.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
