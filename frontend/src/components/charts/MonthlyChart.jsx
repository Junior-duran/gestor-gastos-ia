import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AXIS_COLOR, EMERALD, GRID_COLOR, TOOLTIP_STYLE, VIOLET } from '../../lib/chartColors';
import { formatCompact, formatMoney, MONTH_NAMES } from '../../lib/format';

// Barras por mes; el mes seleccionado se resalta en violeta.
export default function MonthlyChart({ months, selectedMonth }) {
  const data = months.map(({ month, total }) => ({
    month,
    total,
    name: MONTH_NAMES[month - 1].slice(0, 3),
  }));

  return (
    <div className="h-72" role="img" aria-label="Gráfico de gastos por mes">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
          <Bar dataKey="total" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.month} fill={entry.month === selectedMonth ? VIOLET : EMERALD} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
