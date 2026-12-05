import { formatMoney } from '../../lib/format';

// Reparto del mes por categoría: lista con barras finas en gris, de mayor a menor.
export default function CategoryChart({ categories, total }) {
  return (
    <ul className="space-y-3.5" aria-label="Gastos por categoría">
      {categories.map((category) => {
        const share = total > 0 ? Math.round((category.total / total) * 100) : 0;
        return (
          <li key={category.id} className="text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="truncate text-zinc-200">{category.name}</span>
              <span className="shrink-0 tabular-nums text-zinc-400">
                <span className="font-medium text-zinc-100">{formatMoney(category.total)}</span>
                {` (${share}%)`}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-zinc-400" style={{ width: `${share}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
