import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AXIS_COLOR, GRID_COLOR, TOOLTIP_STYLE } from '../../lib/chartColors';
import { formatCompact, formatMoney, MONTH_NAMES } from '../../lib/format';

// Promedio de los meses que tienen gastos (los meses en cero no bajan el promedio).
function averageOfActiveMonths(months) {
  const active = months.filter((month) => month.total > 0);
  if (active.length === 0) return 0;
  return active.reduce((sum, month) => sum + month.total, 0) / active.length;
}

// Barras por mes con degradado verde; el mes seleccionado va en violeta.
export default function MonthlyChart({ months, selectedMonth }) {
  const data = months.map(({ month, total }) => ({
    month,
    total,
    name: MONTH_NAMES[month - 1].slice(0, 3),
  }));
  const average = averageOfActiveMonths(months);

  return (
    <div>
      <div className="h-72" role="img" aria-label="Gráfico de gastos por mes">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="monthly-bar-emerald" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
              <linearGradient id="monthly-bar-violet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={GRID_COLOR} vertical={false} />
            <XAxis
              dataKey="name"
              stroke={AXIS_COLOR}
              tickLine={false}
              axisLine={false}
              fontSize={12}
            />
            <YAxis
              stroke={AXIS_COLOR}
              tickLine={false}
              axisLine={false}
              fontSize={12}
              width={56}
              tickFormatter={formatCompact}
            />
            <Tooltip
              cursor={{ fill: GRID_COLOR }}
              formatter={(value) => [formatMoney(value), 'Gastado']}
              {...TOOLTIP_STYLE}
            />
            {average > 0 && (
              <ReferenceLine
                y={average}
                stroke="#A78BFA"
                strokeDasharray="4 4"
                strokeOpacity={0.7}
              />
            )}
            <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={44}>
              {data.map((entry) => (
                <Cell
                  key={entry.month}
                  fill={
                    entry.month === selectedMonth
                      ? 'url(#monthly-bar-violet)'
                      : 'url(#monthly-bar-emerald)'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
          Gasto mensual
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-violet-500" aria-hidden="true" />
          Mes seleccionado
        </span>
        {average > 0 && (
          <span className="flex items-center gap-1.5">
            <span className="w-4 border-t border-dashed border-violet-400" aria-hidden="true" />
            Promedio: <span className="tabular-nums text-slate-300">{formatMoney(average)}</span>
          </span>
        )}
      </div>
    </div>
  );
}
