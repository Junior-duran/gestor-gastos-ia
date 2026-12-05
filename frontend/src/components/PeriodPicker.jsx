import { MONTH_NAMES } from '../lib/format';

const YEARS_BACK = 3;

function yearOptions() {
  const current = new Date().getFullYear();
  return Array.from({ length: YEARS_BACK + 2 }, (_, index) => current + 1 - index);
}

const selectClass =
  'rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500';

export default function PeriodPicker({ period, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <label className="sr-only" htmlFor="period-month">
        Mes
      </label>
      <select
        id="period-month"
        className={selectClass}
        value={period.month}
        onChange={(event) => onChange({ ...period, month: Number(event.target.value) })}
      >
        {MONTH_NAMES.map((name, index) => (
          <option key={name} value={index + 1}>
            {name}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="period-year">
        Año
      </label>
      <select
        id="period-year"
        className={selectClass}
        value={period.year}
        onChange={(event) => onChange({ ...period, year: Number(event.target.value) })}
      >
        {yearOptions().map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  );
}
