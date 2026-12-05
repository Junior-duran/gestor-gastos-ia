import { ArrowDown, ArrowUp } from 'lucide-react';
import { formatMoney, MONTH_NAMES } from '../../lib/format';

const CHIP_TONES = {
  neutral: 'bg-white/10 text-zinc-200',
  positive: 'bg-green-500/15 text-green-400',
  negative: 'bg-red-500/15 text-red-400',
};

export function Chip({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${CHIP_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

function StatCard({ label, value, chip, highlight = false, valueClass = 'text-white' }) {
  return (
    <div
      className={`rounded-xl border bg-[#121215] p-5 ${highlight ? 'border-green-500/40' : 'border-white/10'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm text-zinc-400">{label}</span>
        {chip}
      </div>
      <p
        className={`mt-3 text-[28px] font-semibold leading-none tracking-tight tabular-nums ${valueClass}`}
      >
        {value}
      </p>
    </div>
  );
}

// Variación contra el mes anterior del mismo año (null si no hay con qué comparar).
function monthOverMonth(months, month, currentTotal) {
  if (month <= 1) return null;
  const previous = months[month - 2]?.total || 0;
  if (previous <= 0) return null;
  return {
    change: Math.round(((currentTotal - previous) / previous) * 100),
    previousName: MONTH_NAMES[month - 2].slice(0, 3).toLowerCase(),
  };
}

function SpentChip({ comparison }) {
  if (!comparison) return null;
  const Arrow = comparison.change > 0 ? ArrowUp : ArrowDown;
  return (
    <Chip>
      <Arrow className="h-3 w-3" aria-hidden="true" />
      {Math.abs(comparison.change)}% vs {comparison.previousName}
    </Chip>
  );
}

function availableChip(budget, remaining) {
  if (budget <= 0) return <Chip>Sin presupuesto</Chip>;
  if (remaining < 0) return <Chip tone="negative">Excedido</Chip>;
  return <Chip tone="positive">{((remaining / budget) * 100).toFixed(1)}% libre</Chip>;
}

export default function StatCards({ monthly, byCategory, budgets, period }) {
  const spent = byCategory.total;
  const { budget, remaining } = budgets.totals;
  const budgetCount = budgets.budgets.length;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <StatCard
        label="Gastado este mes"
        value={formatMoney(spent)}
        highlight
        chip={<SpentChip comparison={monthOverMonth(monthly.months, period.month, spent)} />}
      />
      <StatCard
        label="Presupuesto del mes"
        value={formatMoney(budget)}
        chip={
          budgetCount > 0 ? (
            <Chip tone="positive">
              {budgetCount} {budgetCount === 1 ? 'categoría' : 'categorías'}
            </Chip>
          ) : (
            <Chip>Sin definir</Chip>
          )
        }
      />
      <StatCard
        label="Disponible"
        value={formatMoney(remaining)}
        valueClass={remaining < 0 ? 'text-red-400' : 'text-white'}
        chip={availableChip(budget, remaining)}
      />
    </div>
  );
}
