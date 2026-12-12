import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import CategoryChart from '../components/charts/CategoryChart';
import MonthlyChart, { VISIBLE_MONTHS } from '../components/charts/MonthlyChart';
import AiSummaryCard from '../components/dashboard/AiSummaryCard';
import BudgetSummary from '../components/dashboard/BudgetSummary';
import RecentExpenses from '../components/dashboard/RecentExpenses';
import StatCards from '../components/dashboard/StatCards';
import PeriodPicker from '../components/PeriodPicker';
import { Alert, Button, Card, Spinner } from '../components/ui';
import { useAsyncData } from '../hooks/useAsyncData';
import { currentPeriod, MONTH_NAMES } from '../lib/format';
import {
  getBudgetStatus,
  getCategoryReport,
  getMonthlyReport,
  listExpenses,
} from '../services/finance';

const RECENT_LIMIT = 5;

// Primer y último día del mes en formato "AAAA-MM-DD" (UTC, igual que el backend).
function monthRange({ month, year }) {
  const from = `${year}-${String(month).padStart(2, '0')}-01`;
  const to = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  return { from, to };
}

function DashboardContent({ data, period }) {
  const { monthly, byCategory, budgets, recent } = data;
  const visibleMonths = Math.min(VISIBLE_MONTHS, period.month);

  return (
    <>
      <StatCards monthly={monthly} byCategory={byCategory} budgets={budgets} period={period} />

      <AiSummaryCard key={`${period.year}-${period.month}`} period={period} />

      <div className="grid gap-4 lg:grid-cols-5">
        <Card
          title="Gastos por mes"
          className="lg:col-span-3"
          action={
            <span className="text-xs text-zinc-400">
              {visibleMonths === 1 ? 'Mes actual' : `Últimos ${visibleMonths} meses`}
            </span>
          }
        >
          <MonthlyChart months={monthly.months} selectedMonth={period.month} />
        </Card>
        <div className="lg:col-span-2">
          <BudgetSummary budgets={budgets.budgets} totals={budgets.totals} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <RecentExpenses expenses={recent.expenses} />
        </div>
        <Card title="Por categoría" className="lg:col-span-2">
          {byCategory.categories.length > 0 ? (
            <CategoryChart categories={byCategory.categories} total={byCategory.total} />
          ) : (
            <p className="text-sm text-zinc-400">Sin gastos este mes.</p>
          )}
        </Card>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const [period, setPeriod] = useState(currentPeriod);

  const loader = useCallback(async () => {
    const [monthly, byCategory, budgets, recent] = await Promise.all([
      getMonthlyReport(period.year),
      getCategoryReport(period),
      getBudgetStatus(period),
      listExpenses({ ...monthRange(period), page: 1, limit: RECENT_LIMIT }),
    ]);
    return { monthly, byCategory, budgets, recent };
  }, [period]);
  const { data, loading, error, reload } = useAsyncData(loader);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">Resumen</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {MONTH_NAMES[period.month - 1]} de {period.year}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PeriodPicker period={period} onChange={setPeriod} />
          <Link
            to="/gastos?nuevo=1"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo gasto
          </Link>
        </div>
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
