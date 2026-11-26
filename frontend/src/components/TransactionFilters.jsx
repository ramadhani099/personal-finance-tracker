import { useState } from 'react'

const emptyValues = { search: '', type: '', from: '', to: '' }

export default function TransactionFilters({ initial, onApply, onReset }) {
  const [values, setValues] = useState(initial)

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onApply(values)
  }

  const handleReset = () => {
    setValues(emptyValues)
    onReset()
  }

  const inputClass = 'w-full rounded border border-gray-300 p-2 text-sm'

  return (
    <form onSubmit={handleSubmit} className="mt-4 rounded bg-white p-4 shadow">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          name="search"
          placeholder="Cari judul..."
          value={values.search}
          onChange={handleChange}
          className={inputClass}
        />

        <select
          name="type"
          value={values.type}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="">Semua jenis</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>

        <input
          name="from"
          type="date"
          value={values.from}
          onChange={handleChange}
          className={inputClass}
          title="Dari tanggal"
        />

        <input
          name="to"
          type="date"
          value={values.to}
          onChange={handleChange}
          className={inputClass}
          title="Sampai tanggal"
        />
      </div>

      <div className="mt-3 flex gap-2">
        <button
          type="submit"
          className="rounded bg-brand-600 px-4 py-1.5 text-sm font-semibold text-white"
        >
          Terapkan
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded border px-4 py-1.5 text-sm"
        >
          Reset
        </button>
      </div>
    </form>
  )
}