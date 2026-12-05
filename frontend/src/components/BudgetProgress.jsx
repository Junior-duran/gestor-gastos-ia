import CategoryIcon from './CategoryIcon';
import { formatMoney } from '../lib/format';

const WARNING_PERCENTAGE = 80;

function barColor(status) {
  if (status.exceeded) return 'bg-rose-500';
  if (status.percentage >= WARNING_PERCENTAGE) return 'bg-violet-500';
  return 'bg-emerald-500';
}

// Una fila de presupuesto: gastado contra el límite, con barra de progreso.
export default function BudgetProgress({ status, actions }) {
  const width = Math.min(status.percentage, 100);

  return (
    <div className="flex items-center gap-3">
      <CategoryIcon category={status.category} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="truncate font-medium text-slate-100">{status.category.name}</span>
          <span className="shrink-0 text-slate-400">
            {formatMoney(status.spent)} de {formatMoney(status.budget)}
          </span>
        </div>
        <div
          className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-700/60"
          role="progressbar"
          aria-label={`Presupuesto de ${status.category.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(width)}
        >
          <div
            className={`h-full rounded-full ${barColor(status)}`}
            style={{ width: `${width}%` }}
          />
        </div>
        <p className={`mt-1 text-xs ${status.exceeded ? 'text-rose-400' : 'text-slate-500'}`}>
          {status.exceeded
            ? `Excedido por ${formatMoney(Math.abs(status.remaining))}`
            : `Disponible: ${formatMoney(status.remaining)} (${status.percentage}% usado)`}
        </p>
      </div>
      {actions}
    </div>
  );
}
