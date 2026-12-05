import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CHART_COLORS, TOOLTIP_STYLE } from '../../lib/chartColors';
import { formatMoney } from '../../lib/format';

const colorAt = (index) => CHART_COLORS[index % CHART_COLORS.length];

// Dona por categoría con su leyenda (monto y porcentaje del total del mes).
export default function CategoryChart({ categories, total }) {
  return (
    <div>
      <div className="h-52" role="img" aria-label="Gráfico de gastos por categoría">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categories}
              dataKey="total"
              nameKey="name"
              innerRadius="60%"
              outerRadius="90%"
              paddingAngle={2}
              stroke="none"
            >
              {categories.map((category, index) => (
                <Cell key={category.id} fill={colorAt(index)} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatMoney(value)} {...TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-4 space-y-2">
        {categories.map((category, index) => (
          <li key={category.id} className="flex items-center gap-2 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: colorAt(index) }}
              aria-hidden="true"
            />
            <span className="flex-1 truncate text-slate-300">{category.name}</span>
            <span className="font-medium text-slate-100">{formatMoney(category.total)}</span>
            <span className="w-12 text-right text-xs text-slate-500">
              {total > 0 ? `${Math.round((category.total / total) * 100)}%` : '0%'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
