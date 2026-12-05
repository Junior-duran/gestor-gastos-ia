import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { AXIS_COLOR, BAR_NEUTRAL, POSITIVE, TOOLTIP_STYLE } from '../../lib/chartColors';
import { formatMoney, MONTH_NAMES } from '../../lib/format';

export const VISIBLE_MONTHS = 4;

// Últimos meses hasta el seleccionado: barras grises y el mes seleccionado en verde.
export default function MonthlyChart({ months, selectedMonth }) {
  const first = Math.max(0, selectedMonth - VISIBLE_MONTHS);
  const data = months.slice(first, selectedMonth).map(({ month, total }) => ({
    month,
    total,
    name: MONTH_NAMES[month - 1].slice(0, 3),
  }));

  return (
    <div className="h-56" role="img" aria-label="Gráfico de gastos de los últimos meses">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
          barCategoryGap="10%"
        >
          <XAxis
            dataKey="name"
            stroke={AXIS_COLOR}
            tickLine={false}
            axisLine={false}
            fontSize={12}
            dy={6}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
            formatter={(value) => [formatMoney(value), 'Gastado']}
            {...TOOLTIP_STYLE}
          />
          <Bar dataKey="total" radius={[6, 6, 6, 6]}>
            {data.map((entry) => (
              <Cell
                key={entry.month}
                fill={entry.month === selectedMonth ? POSITIVE : BAR_NEUTRAL}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
