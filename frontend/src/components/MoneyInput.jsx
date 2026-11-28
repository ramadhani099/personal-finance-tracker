const formatter = new Intl.NumberFormat('id-ID')

// value: angka murni dalam bentuk string, mis. "1000000"
// onChange: dipanggil dengan angka murni, mis. "1000000"
export default function MoneyInput({ value, onChange, ...props }) {
  const display = value ? formatter.format(Number(value)) : ''

  const handleChange = (e) => {
    const digits = e.target.value
      .replace(/\D/g, '')
      .replace(/^0+/, '')
      .slice(0, 13)
    onChange(digits)
  }

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">
        Rp
      </span>
      <input
        {...props}
        type="text"
        inputMode="numeric"
        value={display}
        onChange={handleChange}
        className="w-full rounded-xl border bg-surface py-2.5 pl-10 pr-3 outline-none focus:ring-2 focus:ring-brand-500"
      />
    </div>
  )
}