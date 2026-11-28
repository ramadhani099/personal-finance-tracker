import { useEffect, useState } from 'react'
import api from '../services/api'
import MonthYearPicker from '../components/MonthYearPicker'
import MoneyInput from '../components/MoneyInput'
import { formatRupiah, monthNames } from '../utils/format'



const barColor = (percentage) => {
    if (percentage > 100) return 'bg-loss'
    if (percentage >= 80) return 'bg-amber-500'
    return 'bg-gain'
}

export default function Budgets() {
    const now = new Date()

    const [month, setMonth] = useState(now.getMonth() + 1)
    const [year, setYear] = useState(now.getFullYear())
    const [budgets, setBudgets] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [reloadKey, setReloadKey] = useState(0)

    const [form, setForm] = useState({ category_id: '', amount: '' })
    const [formErrors, setFormErrors] = useState({})
    const [message, setMessage] = useState('')
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        api
            .get('/categories')
            .then((res) =>
                setCategories(res.data.data.filter((c) => c.type === 'expense'))
            )
            .catch(() => setError('Gagal memuat kategori'))
    }, [])

    useEffect(() => {
        let cancelled = false

        api
            .get('/budgets', { params: { month, year } })
            .then((res) => {
                if (cancelled) return
                setBudgets(res.data.data)
                setError('')
            })
            .catch(() => {
                if (!cancelled) setError('Gagal memuat budget')
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })

        return () => {
            cancelled = true
        }
    }, [month, year, reloadKey])

    const handlePeriodChange = (newMonth, newYear) => {
        setLoading(true)
        setMonth(newMonth)
        setYear(newYear)
    }


    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setFormErrors({})
        setMessage('')
        setSaving(true)

        try {
            await api.post('/budgets', { ...form, month, year })
            setForm({ category_id: '', amount: '' })
            setLoading(true)
            setReloadKey((k) => k + 1)
        } catch (err) {
            if (err.response?.status === 422) {
                setFormErrors(err.response.data.errors)
            } else {
                setMessage(err.response?.data?.message || 'Terjadi kesalahan, coba lagi')
            }
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (b) => {
        if (!window.confirm(`Hapus budget "${b.category?.name}"?`)) return

        try {
            await api.delete(`/budgets/${b.id}`)
            setLoading(true)
            setReloadKey((k) => k + 1)
        } catch {
            setError('Gagal menghapus budget')
        }
    }

    const handleEdit = async (b) => {
        const input = window.prompt(
            `Batas baru untuk "${b.category?.name}" (Rp):`,
            Math.round(Number(b.amount))
        )
        if (input === null) return // user menekan Batal

        const newAmount = Number(input.replace(/\D/g, ''))
        if (!newAmount || newAmount <= 0) {
            setError('Nominal harus berupa angka lebih dari 0')
            return
        }

        try {
            await api.put(`/budgets/${b.id}`, { amount: newAmount })
            setLoading(true)
            setReloadKey((k) => k + 1)
        } catch (err) {
            setError(err.response?.data?.errors?.amount?.[0] || 'Gagal mengubah budget')
        }
    }

        const inputClass =
        'w-full rounded-xl border bg-surface px-3 py-2.5 outline-none focus:ring-2 focus:ring-brand-500'

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-2xl font-bold">Budgets</h1>
                <MonthYearPicker month={month} year={year} onChange={handlePeriodChange} />
            </div>

            <form
                onSubmit={handleSubmit}
                className="mt-4 space-y-3 rounded border bg-surface p-4 shadow"
            >
                <h2 className="font-semibold">
                    Tambah Budget ({monthNames[month - 1]} {year})
                </h2>

                {message && (
                    <p className="rounded bg-loss/15 p-2 text-sm text-loss">{message}</p>
                )}

                <div>
                    <select
                        name="category_id"
                        value={form.category_id}
                        onChange={handleChange}
                        className={inputClass}
                    >
                        <option value="">Pilih kategori pengeluaran</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                    {formErrors.category_id && (
                        <p className="mt-1 text-sm text-loss">{formErrors.category_id[0]}</p>
                    )}
                </div>

                <div>
                    <MoneyInput
                        value={form.amount}
                        onChange={(v) => setForm({ ...form, amount: v })}
                        placeholder="Batas budget (Rp)"
                    />
                    {formErrors.amount && (
                        <p className="mt-1 text-sm text-loss">{formErrors.amount[0]}</p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="rounded bg-brand-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                >
                    {saving ? 'Menyimpan...' : 'Simpan Budget'}
                </button>
            </form>

            {error && (
                <p className="mt-4 rounded bg-loss/15 p-2 text-sm text-loss">{error}</p>
            )}

            {loading && <p className="mt-4 text-muted">Memuat...</p>}

            {!loading && budgets.length === 0 && !error && (
                <p className="mt-4 text-muted">Belum ada budget di bulan ini.</p>
            )}

            {!loading && budgets.length > 0 && (
                <ul className="mt-4 space-y-3">
                    {budgets.map((b) => (
                        <li key={b.id} className="rounded border bg-surface p-4 shadow">
                            <div className="flex items-center justify-between">
                                <span className="font-medium">{b.category?.name}</span>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleEdit(b)}
                                        className="text-sm text-brand-600 underline"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(b)}
                                        className="text-sm text-loss underline"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>

                            <div className="mt-2 h-3 w-full overflow-hidden rounded bg-line">
                                <div
                                    className={`h-full ${barColor(b.percentage)}`}
                                    style={{ width: `${Math.min(b.percentage, 100)}%` }}
                                />
                            </div>

                            <div className="mt-2 flex justify-between text-sm text-muted">
                                <span>
                                    {formatRupiah(b.spent)} dari {formatRupiah(b.amount)} (
                                    {b.percentage}%)
                                </span>
                                <span className={b.remaining < 0 ? 'text-loss' : ''}>
                                    {b.remaining < 0 ? 'Lebih ' : 'Sisa '}
                                    {formatRupiah(Math.abs(b.remaining))}
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}