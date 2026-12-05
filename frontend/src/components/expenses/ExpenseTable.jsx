import { Pencil, Trash2 } from 'lucide-react';
import CategoryIcon from '../CategoryIcon';
import { Button } from '../ui';
import { formatDate, formatMoney } from '../../lib/format';

export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-slate-700 text-xs uppercase tracking-wide text-slate-400">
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
        <tbody className="divide-y divide-slate-800">
          {expenses.map((expense) => (
            <tr key={expense.id} className="text-slate-200">
              <td className="whitespace-nowrap py-3 pr-4 text-slate-400">
                {formatDate(expense.date)}
              </td>
              <td className="py-3 pr-4">
                <p className="font-medium text-slate-100">{expense.description}</p>
                {expense.merchant && <p className="text-xs text-slate-500">{expense.merchant}</p>}
              </td>
              <td className="py-3 pr-4">
                <span className="flex items-center gap-2">
                  <CategoryIcon category={expense.category} />
                  {expense.category?.name}
                </span>
              </td>
              <td className="whitespace-nowrap py-3 pr-4 text-right font-semibold text-slate-100">
                {formatMoney(expense.amount)}
              </td>
              <td className="whitespace-nowrap py-3 text-right">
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
                  className="px-2 hover:text-rose-400"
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
