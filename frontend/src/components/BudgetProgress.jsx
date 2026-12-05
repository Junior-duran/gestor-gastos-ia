import CategoryIcon from './CategoryIcon';
import { formatMoney } from '../lib/format';

const WARNING_PERCENTAGE = 80;

function tone(status) {
  if (status.exceeded) return { bar: 'bg-rose-500', chip: 'bg-rose-500/15 text-rose-300' };
  if (status.percentage >= WARNING_PERCENTAGE) {
    return { bar: 'bg-violet-500', chip: 'bg-violet-500/15 text-violet-300' };
  }
  return { bar: 'bg-emerald-500', chip: 'bg-emerald-500/15 text-emerald-300' };
}

// Una fila de presupuesto: gastado contra el límite, con barra de progreso.
export default function BudgetProgress({ status, actions }) {
  const width = Math.min(status.percentage, 100);
  const colors = tone(status);

  return (
    <div className="flex items-center gap-3">
      <CategoryIcon category={status.category} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate font-medium text-slate-100">{status.category.name}</span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${colors.chip}`}
            >
              {status.percentage}%
            </span>
          </span>
          <span className="shrink-0 tabular-nums text-slate-400">
            <span className="text-slate-200">{formatMoney(status.spent)}</span> de{' '}
            {formatMoney(status.budget)}
          </span>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-700/60"
          role="progressbar"
          aria-label={`Presupuesto de ${status.category.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(width)}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${colors.bar}`}
            style={{ width: `${width}%` }}
          />
        </div>
        <p className={`mt-1 text-xs ${status.exceeded ? 'text-rose-400' : 'text-slate-500'}`}>
          {status.exceeded
            ? `Excedido por ${formatMoney(Math.abs(status.remaining))}`
            : `Disponible: ${formatMoney(status.remaining)}`}
        </p>
      </div>
      {actions}
    </div>
  );
}
