import { useEffect, useState } from 'react'
import api from '../services/api'
import {Link} from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'

const groups = [
  {
    type: 'income',
    label: 'Pemasukan',
    border: 'border-green-500',
    text: 'text-green-700',
  },
  {
    type: 'expense',
    label: 'Pengeluaran',
    border: 'border-red-500',
    text: 'text-red-700',
  },
]

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [form, setForm] = useState({ type: 'expense', name: '' })
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false

    api
      .get('/categories')
      .then((res) => {
        if (cancelled) return
        setCategories(res.data.data)
        setError('')
      })
      .catch(() => {
        if (!cancelled) setError('Gagal memuat kategori')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const reload = () => {
    setLoading(true)
    setReloadKey((k) => k + 1)
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormErrors({})
    setError('')
    setSaving(true)

    try {
      await api.post('/categories', form)
      setForm({ ...form, name: '' })
      reload()
    } catch (err) {
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors)
      } else {
        setError(err.response?.data?.message || 'Terjadi kesalahan, coba lagi')
      }
    } finally {
      setSaving(false)
    }
  }

  const handleRename = async (c) => {
    const input = window.prompt(`Nama baru untuk "${c.name}":`, c.name)
    if (input === null) return

    setError('')
    try {
      await api.put(`/categories/${c.id}`, { name: input })
      reload()
    } catch (err) {
      setError(
        err.response?.data?.errors?.name?.[0] ||
          err.response?.data?.message ||
          'Gagal mengubah nama'
      )
    }
  }

  const handleDelete = async (c) => {
    if (!window.confirm(`Hapus kategori "${c.name}"?`)) return

    setError('')
    try {
      await api.delete(`/categories/${c.id}`)
      reload()
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus kategori')
    }
  }

    const inputClass = 'w-full rounded border border-gray-300 p-2'

  return (
    <div>
      <h1 className="text-2xl font-bold">Categories</h1>
      <p className="mt-1 text-sm text-gray-600">
        Kategori adalah label untuk mengelompokkan transaksi, misalnya "Makan"
        atau "Gaji". Kategori dipakai di halaman Transactions, Budgets, dan
        Analytics. Klik nama kategori untuk melihat transaksinya.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-4 rounded bg-white p-4 shadow"
      >
        <h2 className="font-semibold">Tambah Kategori</h2>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="rounded border border-gray-300 p-2 sm:w-44"
          >
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>

          <input
            name="name"
            placeholder="Contoh: Kopi, Parkir, Bonus"
            value={form.name}
            onChange={handleChange}
            className={inputClass}
          />

          <button
            type="submit"
            disabled={saving}
            className="rounded bg-brand-600 px-4 py-2 font-semibold text-white disabled:opacity-50 sm:whitespace-nowrap"
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>

        {formErrors.name && (
          <p className="mt-2 text-sm text-red-600">{formErrors.name[0]}</p>
        )}
        {formErrors.type && (
          <p className="mt-2 text-sm text-red-600">{formErrors.type[0]}</p>
        )}
      </form>

      {error && (
        <p className="mt-4 rounded bg-red-100 p-2 text-sm text-red-700">{error}</p>
      )}

      {loading && <p className="mt-4 text-gray-500">Memuat...</p>}

      {!loading && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {groups.map((g) => {
            const items = categories.filter((c) => c.type === g.type)

            return (
              <section
                key={g.type}
                className={`rounded border-t-4 bg-white p-4 shadow ${g.border}`}
              >
                <div className="flex items-center justify-between">
                  <h2 className={`font-semibold ${g.text}`}>{g.label}</h2>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                    {items.length} kategori
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="mt-3 text-sm text-gray-500">
                    Belum ada kategori. Tambahkan lewat form di atas.
                  </p>
                ) : (
                  <ul className="mt-2 divide-y">
                    {items.map((c) => (
                      <li
                        key={c.id}
                        className="flex items-center justify-between py-2"
                      >
                        <Link
                          to={`/transactions?category_id=${c.id}`}
                          title="Lihat transaksi kategori ini"
                          className="hover:text-brand-600 hover:underline"
                        >
                          {c.name}
                        </Link>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleRename(c)}
                            title="Ubah nama"
                            aria-label={`Ubah nama ${c.name}`}
                            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-brand-600"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(c)}
                            title="Hapus"
                            aria-label={`Hapus ${c.name}`}
                            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}