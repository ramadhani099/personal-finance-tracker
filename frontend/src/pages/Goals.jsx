import { useEffect, useState } from 'react'
import {
  CalendarDays,
  ChevronDown,
  History,
  Pencil,
  PiggyBank,
  Plus,
  Trash2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'
import MoneyInput from '../components/MoneyInput'
import { formatRupiah } from '../utils/format'

const inputClass =
  'w-full rounded-xl border bg-surface px-3 py-2.5 outline-none focus:ring-2 focus:ring-brand-500'

const DAY = 24 * 60 * 60 * 1000

function GoalCard({ goal, onUpdated, onDeleted }) {
  const [today] = useState(() => Date.now())
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [deposits, setDeposits] = useState(null)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [form, setForm] = useState({
    name: goal.name,
    target_amount: String(Math.round(Number(goal.target_amount))),
    deadline: goal.deadline ?? '',
  })
  const [errors, setErrors] = useState({})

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

  const toggleHistory = async () => {
    const next = !showHistory
    setShowHistory(next)

    // Riwayat hanya diambil saat pertama kali dibuka
    if (next && deposits === null) {
      setHistoryLoading(true)
      try {
        const res = await api.get(`/goals/${goal.id}/deposits`)
        setDeposits(res.data.data)
      } catch {
        toast.error('Gagal memuat riwayat tabungan')
      } finally {
        setHistoryLoading(false)
      }
    }
  }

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
      const res = await api.put(`/goals/${goal.id}`, {
        ...form,
        deadline: form.deadline || null,
      })
      onUpdated(res.data.data)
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
      const res = await api.post(`/goals/${goal.id}/deposit`, { amount })
      onUpdated(res.data.data)
      setAmount('')
      if (deposits !== null) {
        setDeposits((prev) => [res.data.deposit, ...prev])
      }
      toast.success(res.data.message)
    } catch (err) {
      toast.error(err.response?.data?.errors?.amount?.[0] || 'Gagal menambah tabungan')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(`Hapus goal "${goal.name}"?`)) return
    try {
      await api.delete(`/goals/${goal.id}`)
      onDeleted(goal.id)
      toast.success('Goal dihapus')
    } catch {
      toast.error('Gagal menghapus goal')
    }
  }

  if (editing) {
    return (
      <form onSubmit={handleEdit} className="space-y-3 rounded-2xl border bg-surface p-5">
        <h2 className="font-semibold">Edit goal</h2>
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
    )
  }

  return (
    <div className="rounded-2xl border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
            <PiggyBank size={22} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">{goal.name}</h2>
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
            <Pencil size={16} />
          </button>
          <button
            onClick={handleDelete}
            title="Hapus goal"
            aria-label="Hapus goal"
            className="rounded-full p-2 text-muted hover:bg-loss/15 hover:text-loss"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <p className="text-xl font-bold">{formatRupiah(saved)}</p>
        <p className="text-sm text-muted">dari {formatRupiah(target)}</p>
      </div>

      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-soft">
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

      <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-soft p-3">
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
      </div>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}

      <form onSubmit={handleDeposit} className="mt-4 flex gap-2">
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
          className="whitespace-nowrap rounded-xl bg-brand-600 px-4 font-medium text-white hover:bg-brand-500 disabled:opacity-60"
        >
          {saving ? '...' : 'Tabung'}
        </button>
      </form>

      <button
        type="button"
        onClick={toggleHistory}
        className="mt-4 flex w-full items-center justify-between text-sm font-medium text-brand-700 hover:underline"
      >
        <span className="flex items-center gap-2">
          <History size={16} />
          Riwayat tabungan
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform ${showHistory ? 'rotate-180' : ''}`}
        />
      </button>

      {showHistory && (
        <div className="mt-2">
          {historyLoading && <div className="h-12 animate-pulse rounded-xl bg-line" />}

          {!historyLoading && deposits && deposits.length === 0 && (
            <p className="text-xs text-muted">
              Belum ada setoran yang tercatat. Setoran sebelum fitur riwayat ada
              tidak punya catatan.
            </p>
          )}

          {!historyLoading && deposits && deposits.length > 0 && (
            <ul className="max-h-56 divide-y divide-line overflow-y-auto rounded-xl border bg-soft/50">
              {deposits.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
                >
                  <span className="text-muted">
                    {new Date(d.created_at).toLocaleString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <span className="whitespace-nowrap font-semibold text-gain">
                    + {formatRupiah(Number(d.amount))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export default function Goals() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', target_amount: '', deadline: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .get('/goals')
      .then((res) => {
        if (!cancelled) setGoals(res.data.data)
      })
      .catch(() => {
        if (!cancelled) setError('Gagal memuat goals')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    try {
      const res = await api.post('/goals', {
        ...form,
        deadline: form.deadline || null,
      })
      setGoals((prev) => [res.data.data, ...prev])
      setForm({ name: '', target_amount: '', deadline: '' })
      setShowForm(false)
      toast.success(res.data.message)
    } catch (err) {
      const apiErrors = err.response?.data?.errors
      if (apiErrors) setErrors(apiErrors)
      else toast.error('Gagal membuat goal')
    } finally {
      setSaving(false)
    }
  }

  const handleUpdated = (updated) =>
    setGoals((prev) => prev.map((g) => (g.id === updated.id ? updated : g)))

  const handleDeleted = (id) => setGoals((prev) => prev.filter((g) => g.id !== id))

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Goals</h1>
          <p className="text-sm text-muted">Nabung untuk hal yang kamu inginkan.</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1 rounded-xl bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-500"
        >
          <Plus size={16} />
          <span>{showForm ? 'Tutup' : 'Goal Baru'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mt-5 space-y-4 rounded-2xl border bg-surface p-5"
        >
          <div>
            <label className="mb-1 block text-sm font-medium">Nama goal</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Laptop baru"
              className={inputClass}
              required
            />
            {errors.name && <p className="mt-1 text-sm text-loss">{errors.name[0]}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Target nominal</label>
            <MoneyInput
              value={form.target_amount}
              onChange={(v) => setForm({ ...form, target_amount: v })}
              placeholder="0"
              required
            />
            {errors.target_amount && (
              <p className="mt-1 text-sm text-loss">{errors.target_amount[0]}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Target tanggal (opsional)</label>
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
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-brand-600 py-2.5 font-medium text-white hover:bg-brand-500 disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Goal'}
          </button>
        </form>
      )}

      {error && (
        <p className="mt-4 rounded bg-loss/15 p-2 text-sm text-loss">{error}</p>
      )}

      {loading && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[1, 2].map((n) => (
            <div key={n} className="h-60 animate-pulse rounded-2xl bg-line" />
          ))}
        </div>
      )}

      {!loading && !error && goals.length === 0 && (
        <div className="mt-8 flex flex-col items-center gap-2 text-center text-muted">
          <PiggyBank size={40} />
          <p>Belum ada goal. Klik &quot;Goal Baru&quot; untuk mulai menabung.</p>
        </div>
      )}

      {!loading && goals.length > 0 && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onUpdated={handleUpdated}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}
    </div>
  )
}