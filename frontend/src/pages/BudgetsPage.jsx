import { useCallback, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import BudgetForm from '../components/budgets/BudgetForm';
import BudgetProgress from '../components/BudgetProgress';
import ConfirmDialog from '../components/ConfirmDialog';
import PeriodPicker from '../components/PeriodPicker';
import { Alert, Button, Card, EmptyState, Modal, Spinner } from '../components/ui';
import { useAsyncData } from '../hooks/useAsyncData';
import { currentPeriod, formatMoney, MONTH_NAMES } from '../lib/format';
import {
  createBudget,
  deleteBudget,
  getBudgetStatus,
  listCategories,
  updateBudget,
} from '../services/finance';

function Totals({ totals }) {
  const items = [
    { label: 'Presupuesto total', value: totals.budget, className: 'text-slate-100' },
    { label: 'Gastado', value: totals.spent, className: 'text-violet-300' },
    {
      label: 'Disponible',
      value: totals.remaining,
      className: totals.remaining < 0 ? 'text-rose-400' : 'text-emerald-300',
    },
  ];
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-800/40 p-4">
          <dt className="text-sm text-slate-400">{item.label}</dt>
          <dd className={`mt-1 text-xl font-bold tabular-nums tracking-tight ${item.className}`}>
            {formatMoney(item.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function RowActions({ status, onEdit, onDelete }) {
  return (
    <div className="flex shrink-0">
      <Button
        variant="ghost"
        className="px-2"
        onClick={() => onEdit(status)}
        aria-label={`Editar presupuesto de ${status.category.name}`}
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        className="px-2 hover:text-rose-400"
        onClick={() => onDelete(status)}
        aria-label={`Eliminar presupuesto de ${status.category.name}`}
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

export default function BudgetsPage() {
  const [period, setPeriod] = useState(currentPeriod);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const categoriesState = useAsyncData(listCategories);

  const loader = useCallback(() => getBudgetStatus(period), [period]);
  const { data, loading, error, reload } = useAsyncData(loader);
  const closeForm = useCallback(() => setEditing(null), []);
  const closeDelete = useCallback(() => setDeleting(null), []);

  const budgetedIds = new Set((data?.budgets || []).map((status) => status.category.id));
  const availableCategories = (categoriesState.data || []).filter((c) => !budgetedIds.has(c.id));
  const periodLabel = `${MONTH_NAMES[period.month - 1]} de ${period.year}`;

  async function saveBudget(payload) {
    if (editing === 'new') {
      await createBudget({ ...payload, month: period.month, year: period.year });
    } else {
      await updateBudget(editing.budgetId, { amount: payload.amount });
    }
    setEditing(null);
    reload();
  }

  async function confirmDelete() {
    await deleteBudget(deleting.budgetId);
    setDeleting(null);
    reload();
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Presupuestos</h1>
          <p className="text-sm text-slate-400">Límites de gasto por categoría · {periodLabel}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PeriodPicker period={period} onChange={setPeriod} />
          <Button onClick={() => setEditing('new')} disabled={availableCategories.length === 0}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo presupuesto
          </Button>
        </div>
      </header>

      <Alert>{error || categoriesState.error}</Alert>
      {loading && !data && <Spinner />}

      {data && (
        <>
          <Totals totals={data.totals} />
          <Card title="Por categoría">
            {data.budgets.length === 0 ? (
              <EmptyState
                title={`Sin presupuestos para ${periodLabel}`}
                description="Define cuánto quieres gastar como máximo en cada categoría."
              />
            ) : (
              <div className="space-y-5">
                {data.budgets.map((status) => (
                  <BudgetProgress
                    key={status.budgetId}
                    status={status}
                    actions={
                      <RowActions status={status} onEdit={setEditing} onDelete={setDeleting} />
                    }
                  />
                ))}
              </div>
            )}
          </Card>
        </>
      )}

      {editing && (
        <Modal
          title={editing === 'new' ? `Nuevo presupuesto · ${periodLabel}` : 'Editar presupuesto'}
          onClose={closeForm}
        >
          <BudgetForm
            categories={availableCategories}
            status={editing === 'new' ? null : editing}
            onSubmit={saveBudget}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Eliminar presupuesto"
          message={`¿Eliminar el presupuesto de ${deleting.category.name} para ${periodLabel}? Tus gastos no se borran.`}
          onConfirm={confirmDelete}
          onCancel={closeDelete}
        />
      )}
    </div>
  );
}
