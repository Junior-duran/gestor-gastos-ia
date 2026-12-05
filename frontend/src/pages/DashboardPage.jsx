import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BudgetProgress from '../components/BudgetProgress';
import CategoryChart from '../components/charts/CategoryChart';
import MonthlyChart from '../components/charts/MonthlyChart';
import StatCards from '../components/dashboard/StatCards';
import PeriodPicker from '../components/PeriodPicker';
import { Alert, Button, Card, EmptyState, Spinner } from '../components/ui';
import { useAsyncData } from '../hooks/useAsyncData';
import { currentPeriod, MONTH_NAMES } from '../lib/format';
import { getBudgetStatus, getCategoryReport, getMonthlyReport } from '../services/finance';

const DASHBOARD_BUDGET_LIMIT = 5;

function DashboardContent({ data, period }) {
  const { monthly, byCategory, budgets } = data;
  const visibleBudgets = budgets.budgets.slice(0, DASHBOARD_BUDGET_LIMIT);

  return (
    <>
      <StatCards monthly={monthly} byCategory={byCategory} budgets={budgets} period={period} />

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

      <Card
        title="Presupuestos del mes"
        action={
          budgets.budgets.length > 0 && (
            <Link
              to="/presupuestos"
              className="inline-flex items-center gap-1 text-sm font-medium text-emerald-400 hover:text-emerald-300"
            >
              {budgets.budgets.length > DASHBOARD_BUDGET_LIMIT
                ? `Ver los ${budgets.budgets.length}`
                : 'Administrar'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )
        }
      >
        {budgets.budgets.length > 0 ? (
          <div className="space-y-5">
            {visibleBudgets.map((status) => (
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
