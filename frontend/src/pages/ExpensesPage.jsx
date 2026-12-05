import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import ExpenseForm from '../components/expenses/ExpenseForm';
import ExpenseTable from '../components/expenses/ExpenseTable';
import { Alert, Button, Card, EmptyState, Field, Modal, Spinner } from '../components/ui';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatMoney } from '../lib/format';
import {
  createExpense,
  deleteExpense,
  listCategories,
  listExpenses,
  updateExpense,
} from '../services/finance';

const PAGE_SIZE = 10;
const EMPTY_FILTERS = { from: '', to: '', categoryId: '' };

// Quita los filtros vacíos para no enviarlos a la API.
function toQueryParams(filters, page) {
  const params = { page, limit: PAGE_SIZE };
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params[key] = value;
  });
  return params;
}

function Filters({ filters, categories, onChange, onClear }) {
  const hasFilters = Object.values(filters).some(Boolean);
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
      <Field
        label="Desde"
        type="date"
        value={filters.from}
        onChange={(event) => onChange('from', event.target.value)}
      />
      <Field
        label="Hasta"
        type="date"
        value={filters.to}
        onChange={(event) => onChange('to', event.target.value)}
      />
      <Field
        as="select"
        label="Categoría"
        value={filters.categoryId}
        onChange={(event) => onChange('categoryId', event.target.value)}
      >
        <option value="">Todas</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </Field>
      <Button variant="secondary" onClick={onClear} disabled={!hasFilters}>
        Limpiar filtros
      </Button>
    </div>
  );
}

function Pagination({ pagination, onPageChange }) {
  if (pagination.totalPages <= 1) return null;
  return (
    <nav aria-label="Paginación" className="mt-4 flex items-center justify-between text-sm">
      <span className="text-zinc-400">
        Página {pagination.page} de {pagination.totalPages}
      </span>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Anterior
        </Button>
        <Button
          variant="secondary"
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
        >
          Siguiente
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

export default function ExpensesPage() {
  const categoriesState = useAsyncData(listCategories);
  const categories = categoriesState.data || [];
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  // "?nuevo=1" (botón "Nuevo gasto" del resumen) abre directamente el formulario.
  const [searchParams, setSearchParams] = useSearchParams();
  const [editing, setEditing] = useState(() => (searchParams.get('nuevo') ? 'new' : null));
  const [deleting, setDeleting] = useState(null);

  const loader = useCallback(() => listExpenses(toQueryParams(filters, page)), [filters, page]);
  const { data, loading, error, reload } = useAsyncData(loader);
  const closeForm = useCallback(() => {
    setEditing(null);
    if (searchParams.has('nuevo')) setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);
  const closeDelete = useCallback(() => setDeleting(null), []);

  function updateFilter(name, value) {
    setFilters((previous) => ({ ...previous, [name]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }

  async function saveExpense(payload) {
    if (editing === 'new') {
      await createExpense(payload);
    } else {
      await updateExpense(editing.id, payload);
    }
    closeForm();
    reload();
  }

  async function confirmDelete() {
    await deleteExpense(deleting.id);
    setDeleting(null);
    if (data.expenses.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      reload();
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Gastos</h1>
          <p className="text-sm text-zinc-400">Registra, filtra y edita tus gastos.</p>
        </div>
        <Button onClick={() => setEditing('new')} disabled={categories.length === 0}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo gasto
        </Button>
      </header>

      <Card>
        <Filters
          filters={filters}
          categories={categories}
          onChange={updateFilter}
          onClear={clearFilters}
        />
      </Card>

      <Card
        title="Listado"
        action={
          data && (
            <span className="text-sm text-zinc-400">
              {data.pagination.total} {data.pagination.total === 1 ? 'gasto' : 'gastos'}
            </span>
          )
        }
      >
        <Alert>{error || categoriesState.error}</Alert>
        {loading && !data && <Spinner />}
        {data && data.expenses.length === 0 && (
          <EmptyState
            title="No hay gastos para mostrar"
            description="Registra un gasto o ajusta los filtros."
          />
        )}
        {data && data.expenses.length > 0 && (
          <>
            <ExpenseTable expenses={data.expenses} onEdit={setEditing} onDelete={setDeleting} />
            <Pagination pagination={data.pagination} onPageChange={setPage} />
          </>
        )}
      </Card>

      {editing && (
        <Modal title={editing === 'new' ? 'Nuevo gasto' : 'Editar gasto'} onClose={closeForm}>
          <ExpenseForm
            categories={categories}
            expense={editing === 'new' ? null : editing}
            onSubmit={saveExpense}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Eliminar gasto"
          message={`¿Eliminar "${deleting.description}" por ${formatMoney(deleting.amount)}? Esta acción no se puede deshacer.`}
          onConfirm={confirmDelete}
          onCancel={closeDelete}
        />
      )}
    </div>
  );
}
