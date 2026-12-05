import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CHART_COLORS, TOOLTIP_STYLE } from '../../lib/chartColors';
import { formatMoney } from '../../lib/format';

const colorAt = (index) => CHART_COLORS[index % CHART_COLORS.length];

// Dona por categoría con el total del mes al centro y su leyenda.
export default function CategoryChart({ categories, total }) {
  return (
    <div>
      <div className="relative h-52" role="img" aria-label="Gráfico de gastos por categoría">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categories}
              dataKey="total"
              nameKey="name"
              innerRadius="68%"
              outerRadius="92%"
              paddingAngle={2}
              cornerRadius={4}
              stroke="none"
            >
              {categories.map((category, index) => (
                <Cell key={category.id} fill={colorAt(index)} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatMoney(value)} {...TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-slate-400">Total del mes</span>
          <span className="text-lg font-bold tabular-nums text-slate-100">
            {formatMoney(total)}
          </span>
        </div>
      </div>

      <ul className="mt-4 space-y-2.5">
        {categories.map((category, index) => {
          const share = total > 0 ? Math.round((category.total / total) * 100) : 0;
          return (
            <li key={category.id} className="text-sm">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: colorAt(index) }}
                  aria-hidden="true"
                />
                <span className="flex-1 truncate text-slate-300">{category.name}</span>
                <span className="font-medium tabular-nums text-slate-100">
                  {formatMoney(category.total)}
                </span>
                <span className="w-10 text-right text-xs tabular-nums text-slate-500">
                  {share}%
                </span>
              </div>
              <div className="ml-[18px] mt-1 h-1 overflow-hidden rounded-full bg-slate-700/50">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${share}%`, backgroundColor: colorAt(index) }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
