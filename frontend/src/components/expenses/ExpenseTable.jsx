import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '../ui';
import { formatDate, formatMoney } from '../../lib/format';

export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-400">
          <tr>
            <th scope="col" className="py-3 pr-4 font-medium">
              Fecha
            </th>
            <th scope="col" className="py-3 pr-4 font-medium">
              Descripción
            </th>
            <th scope="col" className="py-3 pr-4 font-medium">
              Categoría
            </th>
            <th scope="col" className="py-3 pr-4 text-right font-medium">
              Monto
            </th>
            <th scope="col" className="py-3 text-right font-medium">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06]">
          {expenses.map((expense) => (
            <tr key={expense.id} className="group text-zinc-200 transition hover:bg-white/[0.03]">
              <td className="whitespace-nowrap py-3 pl-2 pr-4 tabular-nums text-zinc-400">
                {formatDate(expense.date)}
              </td>
              <td className="py-3 pr-4">
                <p className="font-medium text-zinc-100">{expense.description}</p>
                {expense.merchant && <p className="text-xs text-zinc-500">{expense.merchant}</p>}
              </td>
              <td className="py-3 pr-4">
                <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-zinc-400">
                  {expense.category?.name}
                </span>
              </td>
              <td className="whitespace-nowrap py-3 pr-4 text-right font-semibold tabular-nums text-zinc-100">
                {formatMoney(expense.amount)}
              </td>
              <td className="whitespace-nowrap py-3 pr-2 text-right opacity-70 transition group-hover:opacity-100 group-focus-within:opacity-100">
                <Button
                  variant="ghost"
                  className="px-2"
                  onClick={() => onEdit(expense)}
                  aria-label={`Editar ${expense.description}`}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  className="px-2 hover:text-red-400"
                  onClick={() => onDelete(expense)}
                  aria-label={`Eliminar ${expense.description}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
