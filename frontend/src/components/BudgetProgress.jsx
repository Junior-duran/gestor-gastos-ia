import CategoryIcon from './CategoryIcon';
import { formatMoney } from '../lib/format';

const WARNING_PERCENTAGE = 80;

function tone(status) {
  // Al llegar al 100% el presupuesto ya no tiene margen: se marca en rojo, igual que en el resumen.
  if (status.exceeded || status.percentage >= 100) {
    return { bar: 'bg-red-500', chip: 'bg-red-500/15 text-red-400' };
  }
  if (status.percentage >= WARNING_PERCENTAGE) {
    return { bar: 'bg-zinc-200', chip: 'bg-white/10 text-zinc-100' };
  }
  return { bar: 'bg-zinc-500', chip: 'bg-white/[0.06] text-zinc-400' };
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
            <span className="truncate font-medium text-zinc-100">{status.category.name}</span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${colors.chip}`}
            >
              {status.percentage}%
            </span>
          </span>
          <span className="shrink-0 tabular-nums text-zinc-400">
            <span className="text-zinc-200">{formatMoney(status.spent)}</span> de{' '}
            {formatMoney(status.budget)}
          </span>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10"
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
        <p className={`mt-1 text-xs ${status.exceeded ? 'text-red-400' : 'text-zinc-500'}`}>
          {status.exceeded
            ? `Excedido por ${formatMoney(Math.abs(status.remaining))}`
            : `Disponible: ${formatMoney(status.remaining)}`}
        </p>
      </div>
      {actions}
    </div>
  );
}
