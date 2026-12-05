import {
  CircleDollarSign,
  ListOrdered,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { formatMoney, MONTH_NAMES } from '../../lib/format';

// Variación porcentual contra el mes anterior del mismo año (null si no hay con qué comparar).
function monthOverMonth(months, month, currentTotal) {
  if (month <= 1) return null;
  const previous = months[month - 2]?.total || 0;
  if (previous <= 0) return null;
  return {
    change: Math.round(((currentTotal - previous) / previous) * 100),
    previousName: MONTH_NAMES[month - 2].toLowerCase(),
  };
}

function SpentCard({ total, comparison }) {
  const isUp = comparison && comparison.change > 0;
  const TrendIcon = isUp ? TrendingUp : TrendingDown;
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-700 p-5 text-slate-950 shadow-lg shadow-emerald-950/40">
      <Wallet
        className="absolute -bottom-4 -right-4 h-28 w-28 text-emerald-950/10"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-emerald-950/80">Gastado este mes</p>
      <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight">{formatMoney(total)}</p>
      {comparison && (
        <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-950/15 px-2.5 py-1 text-xs font-semibold">
          <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {comparison.change === 0
            ? `Igual que en ${comparison.previousName}`
            : `${Math.abs(comparison.change)}% ${isUp ? 'más' : 'menos'} que en ${comparison.previousName}`}
        </p>
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, accent, valueClass = 'text-slate-100', children }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-800/40 p-5 transition hover:border-slate-700">
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>{label}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className={`mt-2 text-2xl font-bold tabular-nums tracking-tight ${valueClass}`}>{value}</p>
      {children && <div className="mt-3 text-xs text-slate-400">{children}</div>}
    </div>
  );
}

function UsageBar({ percentage }) {
  const exceeded = percentage > 100;
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-slate-700/60" aria-hidden="true">
      <div
        className={`h-full rounded-full ${exceeded ? 'bg-rose-500' : 'bg-violet-500'}`}
        style={{ width: `${Math.min(percentage, 100)}%` }}
      />
    </div>
  );
}

export default function StatCards({ monthly, byCategory, budgets, period }) {
  const spent = byCategory.total;
  const expenseCount = byCategory.categories.reduce((sum, category) => sum + category.count, 0);
  const { budget, remaining } = budgets.totals;
  const usage = budget > 0 ? Math.round((budgets.totals.spent / budget) * 100) : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SpentCard total={spent} comparison={monthOverMonth(monthly.months, period.month, spent)} />

      <StatCard
        label="Presupuesto del mes"
        value={formatMoney(budget)}
        icon={PiggyBank}
        accent="bg-violet-500/15 text-violet-300"
      >
        {budget > 0 ? (
          <div className="space-y-1.5">
            <UsageBar percentage={usage} />
            <p>{usage}% usado</p>
          </div>
        ) : (
          'Sin presupuestos definidos'
        )}
      </StatCard>

      <StatCard
        label="Disponible"
        value={formatMoney(remaining)}
        icon={CircleDollarSign}
        accent={
          remaining < 0 ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'
        }
        valueClass={remaining < 0 ? 'text-rose-300' : 'text-slate-100'}
      >
        {budget === 0 && 'Define presupuestos para calcularlo'}
        {budget > 0 && remaining < 0 && 'Superaste el presupuesto del mes'}
        {budget > 0 && remaining >= 0 && `${100 - usage}% del presupuesto sin usar`}
      </StatCard>

      <StatCard
        label="Gastos registrados"
        value={expenseCount}
        icon={ListOrdered}
        accent="bg-violet-500/15 text-violet-300"
      >
        {expenseCount > 0 && `Promedio por gasto: ${formatMoney(spent / expenseCount)}`}
      </StatCard>
    </div>
  );
}
