import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  History,
  Pencil,
  PiggyBank,
  Trash2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'
import MoneyInput from '../components/MoneyInput'
import { formatRupiah } from '../utils/format'

const inputClass =
  'w-full rounded-xl border bg-surface px-3 py-2.5 outline-none focus:ring-2 focus:ring-brand-500'

const DAY = 24 * 60 * 60 * 1000
const QUICK_AMOUNTS = [50000, 100000, 500000]

function GoalDetailView({ id }) {
  const navigate = useNavigate()
  const [today] = useState(() => Date.now())
  const [goal, setGoal] = useState(null)
  const [deposits, setDeposits] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', target_amount: '', deadline: '' })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    let cancelled = false

    Promise.all([api.get(`/goals/${id}`), api.get(`/goals/${id}/deposits`)])
      .then(([goalRes, depositsRes]) => {
        if (cancelled) return
        setGoal(goalRes.data.data)
        setDeposits(depositsRes.data.data)
      })
      .catch((err) => {
        if (cancelled) return
        if (err.response?.status === 404) setNotFound(true)
        else setError('Gagal memuat goal')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const startEdit = () => {
    setForm({
      name: goal.name,
      target_amount: String(Math.round(Number(goal.target_amount))),
      deadline: goal.deadline ?? '',
    })
    setErrors({})
    setEditing(true)
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    try {
      const res = await api.put(`/goals/${id}`, {
        ...form,
        deadline: form.deadline || null,
      })
      setGoal(res.data.data)
      setEditing(false)
      toast.success(res.data.message)
    } catch (err) {
      const apiErrors = err.response?.data?.errors
      if (apiErrors) setErrors(apiErrors)
      else toast.error('Gagal memperbarui goal')
    } finally {
      setSaving(false)
    }
  }

  const handleDeposit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await api.post(`/goals/${id}/deposit`, { amount })
      setGoal(res.data.data)
      setDeposits((prev) => [res.data.deposit, ...prev])
      setAmount('')
      toast.success(res.data.message)
    } catch (err) {
      toast.error(err.response?.data?.errors?.amount?.[0] || 'Gagal menambah tabungan')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(`Hapus goal "${goal.name}"? Riwayat tabungannya ikut terhapus.`)) {
      return
    }
    try {
      await api.delete(`/goals/${id}`)
      toast.success('Goal dihapus')
      navigate('/goals')
    } catch {
      toast.error('Gagal menghapus goal')
    }
  }

  const backLink = (
    <Link
      to="/goals"
      className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"
    >
      <ArrowLeft size={18} /> Semua goals
    </Link>
  )

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        {backLink}
        <div className="h-60 animate-pulse rounded-2xl bg-line" />
        <div className="h-32 animate-pulse rounded-2xl bg-line" />
      </div>
    )
  }

  if (notFound || error || !goal) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        {backLink}
        <p className="rounded-xl bg-loss/15 p-3 text-sm text-loss">
          {notFound ? 'Goal tidak ditemukan.' : error || 'Terjadi kesalahan.'}
        </p>
      </div>
    )
  }

  const target = Number(goal.target_amount)
  const saved = Number(goal.saved_amount)
  const remaining = Math.max(0, target - saved)
  const percent = Math.min(100, Math.round((saved / target) * 100))
  const done = saved >= target

  const daysLeft = goal.deadline
    ? Math.ceil((new Date(goal.deadline).getTime() - today) / DAY)
    : null

  let timeLabel = 'Tanpa batas'
  if (daysLeft !== null) {
    if (daysLeft > 0) timeLabel = `${daysLeft} hari lagi`
    else if (daysLeft === 0) timeLabel = 'Hari ini'
    else timeLabel = `Lewat ${Math.abs(daysLeft)} hari`
  }

  let hint = ''
  if (!done && daysLeft !== null && daysLeft > 0) {
    const months = Math.max(1, Math.ceil(daysLeft / 30))
    hint = `Menabung sekitar ${formatRupiah(Math.ceil(remaining / months))} per bulan untuk sampai target.`
  }

  const recordedTotal = deposits.reduce((sum, d) => sum + Number(d.amount), 0)

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {backLink}

      {editing ? (
        <form onSubmit={handleEdit} className="space-y-3 rounded-2xl border bg-surface p-5">
          <h1 className="text-lg font-semibold">Edit goal</h1>
          <div>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nama goal"
              className={inputClass}
              required
            />
            {errors.name && <p className="mt-1 text-sm text-loss">{errors.name[0]}</p>}
          </div>
          <div>
            <MoneyInput
              value={form.target_amount}
              onChange={(v) => setForm({ ...form, target_amount: v })}
              placeholder="Target nominal"
              required
            />
            {errors.target_amount && (
              <p className="mt-1 text-sm text-loss">{errors.target_amount[0]}</p>
            )}
          </div>
          <div>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className={inputClass}
            />
            {errors.deadline && (
              <p className="mt-1 text-sm text-loss">{errors.deadline[0]}</p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-brand-600 py-2.5 font-medium text-white hover:bg-brand-500 disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-xl border px-4 py-2.5 hover:bg-soft"
            >
              Batal
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-2xl border bg-surface p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <PiggyBank size={24} />
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-xl font-bold">{goal.name}</h1>
                {goal.deadline && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                    <CalendarDays size={14} />
                    Target{' '}
                    {new Date(goal.deadline).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                )}
              </div>
            </div>
            <div className="flex shrink-0">
              <button
                onClick={startEdit}
                title="Edit goal"
                aria-label="Edit goal"
                className="rounded-full p-2 text-muted hover:bg-soft hover:text-ink"
              >
                <Pencil size={18} />
              </button>
              <button
                onClick={handleDelete}
                title="Hapus goal"
                aria-label="Hapus goal"
                className="rounded-full p-2 text-muted hover:bg-loss/15 hover:text-loss"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          <p className="mt-5 text-3xl font-bold">{formatRupiah(saved)}</p>
          <p className="text-sm text-muted">terkumpul dari {formatRupiah(target)}</p>

          <div className="mt-3 h-3 overflow-hidden rounded-full bg-soft">
            <div
              className={`h-full rounded-full transition-all ${
                done ? 'bg-gain' : 'bg-gradient-to-r from-brand-500 to-brand-700'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className={`mt-1 text-xs font-medium ${done ? 'text-gain' : 'text-muted'}`}>
            {done ? 'Tercapai! 🎉' : `${percent}% terkumpul`}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-soft p-3">
            <div>
              <p className="text-xs text-muted">{done ? 'Status' : 'Kurang'}</p>
              <p className={`text-sm font-semibold ${done ? 'text-gain' : ''}`}>
                {done ? 'Tercapai' : formatRupiah(remaining)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Sisa waktu</p>
              <p
                className={`text-sm font-semibold ${
                  daysLeft !== null && daysLeft < 0 && !done ? 'text-loss' : ''
                }`}
              >
                {timeLabel}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Setoran</p>
              <p className="text-sm font-semibold">{deposits.length}x</p>
            </div>
          </div>
          {hint && <p className="mt-3 text-xs text-muted">{hint}</p>}
        </div>
      )}

      <section className="rounded-2xl border bg-surface p-5">
        <h2 className="font-semibold">Tambah tabungan</h2>
        <form onSubmit={handleDeposit} className="mt-3 space-y-3">
          <div className="flex gap-2">
            <div className="min-w-0 flex-1">
              <MoneyInput
                value={amount}
                onChange={setAmount}
                placeholder="Nominal tabungan"
                required
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="whitespace-nowrap rounded-xl bg-brand-600 px-5 font-medium text-white hover:bg-brand-500 disabled:opacity-60"
            >
              {saving ? '...' : 'Tabung'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAmount(String(value))}
                className="rounded-full border px-3 py-1 text-xs font-medium text-muted hover:bg-soft hover:text-ink"
              >
                + {formatRupiah(value)}
              </button>
            ))}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border bg-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-semibold">
            <History size={18} />
            Riwayat Tabungan
          </h2>
          {deposits.length > 0 && (
            <span className="text-xs text-muted">
              Tercatat {formatRupiah(recordedTotal)}
            </span>
          )}
        </div>

        {deposits.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Belum ada setoran yang tercatat. Setoran sebelum fitur riwayat ada
            tidak punya catatan.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {deposits.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {new Date(d.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                  <p className="text-xs text-muted">
                    {new Date(d.created_at).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <span className="whitespace-nowrap font-semibold text-gain">
                  + {formatRupiah(Number(d.amount))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default function GoalDetail() {
  const { id } = useParams()
  // key={id}: berpindah ke goal lain otomatis mengulang state dari awal
  return <GoalDetailView key={id} id={id} />
}