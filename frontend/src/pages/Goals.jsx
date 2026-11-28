import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ChevronRight, PiggyBank, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'
import MoneyInput from '../components/MoneyInput'
import { formatRupiah } from '../utils/format'

const inputClass =
  'w-full rounded-xl border bg-surface px-3 py-2.5 outline-none focus:ring-2 focus:ring-brand-500'

function GoalListCard({ goal }) {
  const target = Number(goal.target_amount)
  const saved = Number(goal.saved_amount)
  const remaining = Math.max(0, target - saved)
  const percent = Math.min(100, Math.round((saved / target) * 100))
  const done = saved >= target

  return (
    <Link
      to={`/goals/${goal.id}`}
      className="block rounded-2xl border bg-surface p-5 hover:bg-soft"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <PiggyBank size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold">{goal.name}</h2>
          {goal.deadline && (
            <p className="flex items-center gap-1 text-xs text-muted">
              <CalendarDays size={14} />
              {new Date(goal.deadline).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          )}
        </div>
        <ChevronRight size={18} className="shrink-0 text-muted" />
      </div>

      <div className="mt-4 flex items-end justify-between">
        <p className="text-lg font-bold">{formatRupiah(saved)}</p>
        <p className="text-xs text-muted">dari {formatRupiah(target)}</p>
      </div>

      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-soft">
        <div
          className={`h-full rounded-full ${
            done ? 'bg-gain' : 'bg-gradient-to-r from-brand-500 to-brand-700'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-xs">
        <span className={`font-medium ${done ? 'text-gain' : 'text-muted'}`}>
          {done ? 'Tercapai! 🎉' : `${percent}% terkumpul`}
        </span>
        {!done && <span className="text-muted">Kurang {formatRupiah(remaining)}</span>}
      </div>
    </Link>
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
            <div key={n} className="h-40 animate-pulse rounded-2xl bg-line" />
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
            <GoalListCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </div>
  )
}