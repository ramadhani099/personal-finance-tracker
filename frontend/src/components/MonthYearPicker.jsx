import { monthNames } from '../utils/format'

export default function MonthYearPicker({ month, year, onChange }) {
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i)

  return (
    <div className="flex gap-2">
      <select
        value={month}
        onChange={(e) => onChange(Number(e.target.value), year)}
        className="rounded border border-gray-300 p-2"
      >
        {monthNames.map((name, i) => (
          <option key={name} value={i + 1}>
            {name}
          </option>
        ))}
      </select>

      <select
        value={year}
        onChange={(e) => onChange(month, Number(e.target.value))}
        className="rounded border border-gray-300 p-2"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  )
}