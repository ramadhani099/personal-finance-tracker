import { useEffect, useState } from 'react'
import api from '../services/api'
import MoneyInput from './MoneyInput'

const today = () => new Date().toLocaleDateString('en-CA') // format YYYY-MM-DD

function FieldError({ messages }) {
  if (!messages) return null
  return <p className="mt-1 text-sm text-loss">{messages[0]}</p>
}

export default function TransactionForm({ transaction, onSuccess, onCancel }) {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({
    type: transaction?.type ?? 'expense',
    category_id: transaction?.category_id ?? '',
    title: transaction?.title ?? '',
    // MoneyInput memakai string angka mentah, bukan Number
    amount: transaction ? String(Math.round(Number(transaction.amount))) : '',
    date: transaction?.date ?? today(),
    description: transaction?.description ?? '',
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.data))
      .catch(() => setMessage('Gagal memuat kategori'))
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'type') {
      setForm({ ...form, type: value, category_id: '' })
    } else {
      setForm({ ...form, [name]: value })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setMessage('')
    setLoading(true)

    try {
      if (transaction) {
        await api.put(`/transactions/${transaction.id}`, form)
      } else {
        await api.post('/transactions', form)
      }
      onSuccess()
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors)
      } else {
        setMessage(err.response?.data?.message || 'Terjadi kesalahan, coba lagi')
      }
    } finally {
      setLoading(false)
    }
  }

  const options = categories.filter((c) => c.type === form.type)
  const inputClass =
    'w-full rounded-xl border bg-surface px-3 py-2.5 outline-none focus:ring-2 focus:ring-brand-500'

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-3 rounded-2xl border bg-surface p-5"
    >
      <h2 className="font-semibold">
        {transaction ? 'Ubah Transaksi' : 'Tambah Transaksi'}
      </h2>

      {message && (
        <p className="rounded-xl bg-loss/15 p-3 text-sm text-loss">{message}</p>
      )}

      <div>
        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="expense">Pengeluaran</option>
          <option value="income">Pemasukan</option>
        </select>
        <FieldError messages={errors.type} />
      </div>

      <div>
        <select
          name="category_id"
          value={form.category_id}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="">Pilih kategori</option>
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <FieldError messages={errors.category_id} />
      </div>

      <div>
        <input
          name="title"
          placeholder="Judul"
          value={form.title}
          onChange={handleChange}
          className={inputClass}
        />
        <FieldError messages={errors.title} />
      </div>

      <div>
        <MoneyInput
          value={form.amount}
          onChange={(v) => setForm((f) => ({ ...f, amount: v }))}
          placeholder="Nominal"
        />
        <FieldError messages={errors.amount} />
      </div>

      <div>
        <input
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          className={inputClass}
        />
        <FieldError messages={errors.date} />
      </div>

      <div>
        <textarea
          name="description"
          placeholder="Deskripsi (opsional)"
          value={form.description}
          onChange={handleChange}
          className={inputClass}
        />
        <FieldError messages={errors.description} />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 rounded-xl bg-brand-600 py-2.5 font-semibold text-white hover:bg-brand-500 disabled:opacity-50"
        >
          {loading ? 'Menyimpan...' : 'Simpan'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border px-4 py-2.5 hover:bg-soft"
        >
          Batal
        </button>
      </div>
    </form>
  )
}