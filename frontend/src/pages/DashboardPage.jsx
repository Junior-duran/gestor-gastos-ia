import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleDollarSign, ListOrdered, PiggyBank, Wallet } from 'lucide-react';
import BudgetProgress from '../components/BudgetProgress';
import CategoryChart from '../components/charts/CategoryChart';
import MonthlyChart from '../components/charts/MonthlyChart';
import PeriodPicker from '../components/PeriodPicker';
import { Alert, Button, Card, EmptyState, Spinner } from '../components/ui';
import { useAsyncData } from '../hooks/useAsyncData';
import { currentPeriod, formatMoney, MONTH_NAMES } from '../lib/format';
import { getBudgetStatus, getCategoryReport, getMonthlyReport } from '../services/finance';

function StatCard({ label, value, icon: Icon, accent = 'text-emerald-400' }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-800/40 p-5">
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>{label}</span>
        <Icon className={`h-5 w-5 ${accent}`} aria-hidden="true" />
      </div>
      <p className="mt-2 text-2xl font-bold text-slate-100">{value}</p>
    </div>
  );
}

function DashboardContent({ data, period }) {
  const { monthly, byCategory, budgets } = data;
  const expenseCount = byCategory.categories.reduce((sum, category) => sum + category.count, 0);
  const remaining = budgets.totals.remaining;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Gastado este mes" value={formatMoney(byCategory.total)} icon={Wallet} />
        <StatCard
          label="Presupuesto del mes"
          value={formatMoney(budgets.totals.budget)}
          icon={PiggyBank}
          accent="text-violet-400"
        />
        <StatCard
          label="Disponible"
          value={formatMoney(remaining)}
          icon={CircleDollarSign}
          accent={remaining < 0 ? 'text-rose-400' : 'text-emerald-400'}
        />
        <StatCard
          label="Gastos registrados"
          value={expenseCount}
          icon={ListOrdered}
          accent="text-violet-400"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title={`Gastos por mes · ${period.year}`} className="lg:col-span-2">
          <MonthlyChart months={monthly.months} selectedMonth={period.month} />
        </Card>
        <Card title="Por categoría">
          {byCategory.categories.length > 0 ? (
            <CategoryChart categories={byCategory.categories} total={byCategory.total} />
          ) : (
            <EmptyState title="Sin gastos este mes" />
          )}
        </Card>
      </div>

      <Card title="Presupuestos del mes">
        {budgets.budgets.length > 0 ? (
          <div className="space-y-5">
            {budgets.budgets.map((status) => (
              <BudgetProgress key={status.budgetId} status={status} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No has definido presupuestos para este mes"
            action={
              <Link
                to="/presupuestos"
                className="text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Definir presupuestos
              </Link>
            }
          />
        )}
      </Card>
    </>
  );
}

export default function DashboardPage() {
  const [period, setPeriod] = useState(currentPeriod);

  const loader = useCallback(async () => {
    const [monthly, byCategory, budgets] = await Promise.all([
      getMonthlyReport(period.year),
      getCategoryReport(period),
      getBudgetStatus(period),
    ]);
    return { monthly, byCategory, budgets };
  }, [period]);
  const { data, loading, error, reload } = useAsyncData(loader);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Resumen</h1>
          <p className="text-sm text-slate-400">
            {MONTH_NAMES[period.month - 1]} de {period.year}
          </p>
        </div>
        <PeriodPicker period={period} onChange={setPeriod} />
      </header>

      {error && (
        <div className="space-y-3">
          <Alert>{error}</Alert>
          <Button variant="secondary" onClick={reload}>
            Reintentar
          </Button>
        </div>
      )}
      {loading && !data && <Spinner />}
      {data && <DashboardContent data={data} period={period} />}
    </div>
  );
}
