import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  PiggyBank,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import api from '../services/api'
import MonthYearPicker from '../components/MonthYearPicker'
import Skeleton from '../components/Skeleton'
import { formatRupiah } from '../utils/format'

function SkeletonBlock({ className }) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <Skeleton className="h-full w-full" />
    </div>
  )
}

function GoalMini({ goal }) {
  const target = Number(goal.target_amount)
  const saved = Number(goal.saved_amount)
  const percent = Math.min(100, Math.round((saved / target) * 100))
  const done = saved >= target

  return (
    <Link
      to={`/goals/${goal.id}`}
      className="block rounded-2xl border bg-surface p-4 shadow-sm hover:bg-soft"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <PiggyBank size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{goal.name}</p>
          <p className="text-xs text-muted">
            {formatRupiah(saved)} / {formatRupiah(target)}
          </p>
        </div>
        <span
          className={`text-sm font-semibold ${done ? 'text-gain' : 'text-brand-700'}`}
        >
          {percent}%
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-soft">
        <div
          className={`h-full rounded-full ${
            done ? 'bg-gain' : 'bg-gradient-to-r from-brand-500 to-brand-700'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </Link>
  )
}

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const now = new Date()

  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [data, setData] = useState(null)
  const [goals, setGoals] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    api
      .get('/dashboard', { params: { month, year } })
      .then((res) => {
        if (cancelled) return
        setData(res.data.data)
        setError('')
      })
      .catch(() => {
        if (!cancelled) setError('Gagal memuat dashboard')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [month, year])

  // Goals tidak bergantung pada bulan, jadi cukup diambil sekali
  useEffect(() => {
    let cancelled = false

    api
      .get('/goals')
      .then((res) => {
        if (!cancelled) setGoals(res.data.data)
      })
      .catch(() => {
        if (!cancelled) setGoals([])
      })

    return () => {
      cancelled = true
    }
  }, [])

  const handlePeriodChange = (newMonth, newYear) => {
    setLoading(true)
    setMonth(newMonth)
    setYear(newYear)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Selamat datang kembali,</p>
          <h1 className="text-2xl font-bold">{user.name}</h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/goals"
            title="Goals"
            aria-label="Goals"
            className="grid h-10 w-10 place-items-center rounded-xl border bg-surface text-brand-700 hover:bg-soft"
          >
            <PiggyBank size={20} />
          </Link>
          <MonthYearPicker month={month} year={year} onChange={handlePeriodChange} />
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-loss/15 p-3 text-sm text-loss">
          {error}
        </p>
      )}

      {loading && (
        <div className="mt-5 space-y-4">
          <SkeletonBlock className="h-56 rounded-3xl" />
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <SkeletonBlock key={n} className="h-16 rounded-2xl" />
            ))}
          </div>
        </div>
      )}

      {!loading && data && (
        <>
          {/* Kartu saldo gabungan */}
          <div className="mt-5 overflow-hidden rounded-3xl border shadow-xl shadow-brand-500/30 ring-1 ring-white/10">
            <div className="relative overflow-hidden bg-gradient-to-br from-brand-500 to-brand-700 p-6 text-white">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border bg-surface/10" />
              <div className="absolute -bottom-12 right-16 h-32 w-32 rounded-full border bg-surface/10" />

              <p className="relative text-sm text-white/80">Saldo Total</p>
              <p className="relative mt-1 text-3xl font-bold sm:text-4xl">
                {formatRupiah(data.total_balance)}
              </p>
              <p className="relative mt-4 inline-block rounded-full border bg-surface/20 px-3 py-1 text-xs font-medium">
                {data.summary.balance < 0 ? '-' : '+'}{' '}
                {formatRupiah(Math.abs(data.summary.balance))} bulan ini
              </p>
            </div>

            <div className="grid grid-cols-2 divide-x divide-line bg-surface">
              <div className="p-4">
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <TrendingUp size={14} className="text-gain" />
                  Pemasukan
                </p>
                <p className="mt-1 text-base font-bold text-gain sm:text-lg">
                  {formatRupiah(data.summary.income)}
                </p>
              </div>
              <div className="p-4">
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <TrendingDown size={14} className="text-loss" />
                  Pengeluaran
                </p>
                <p className="mt-1 text-base font-bold text-loss sm:text-lg">
                  {formatRupiah(data.summary.expense)}
                </p>
              </div>
            </div>
          </div>

          {goals && (
            <>
              <div className="mt-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Goals</h2>
                <Link
                  to="/goals"
                  className="text-sm font-medium text-brand-700 hover:underline"
                >
                  Lihat semua
                </Link>
              </div>

              {goals.length === 0 ? (
                <Link
                  to="/goals"
                  className="mt-3 flex items-center gap-3 rounded-2xl border border-dashed bg-surface p-4 text-muted hover:bg-soft"
                >
                  <PiggyBank size={22} />
                  Belum ada goal. Buat goal pertama kamu
                </Link>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {goals.slice(0, 2).map((g) => (
                    <GoalMini key={g.id} goal={g} />
                  ))}
                </div>
              )}
            </>
          )}

          <div className="mt-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Transaksi Terbaru</h2>
            <Link
              to="/transactions"
              className="text-sm font-medium text-brand-700 hover:underline"
            >
              Lihat semua
            </Link>
          </div>

          {data.recent_transactions.length === 0 ? (
            <p className="mt-2 text-muted">Belum ada transaksi.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {data.recent_transactions.map((t) => {
                const isIncome = t.type === 'income'
                return (
                  <li key={t.id}>
                    <Link
                      to="/transactions"
                      className="flex items-center gap-3 rounded-2xl border bg-surface p-3.5 shadow-sm hover:bg-soft"
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
                          isIncome
                            ? 'bg-gain/15 text-gain'
                            : 'bg-loss/15 text-loss'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft size={18} />
                        ) : (
                          <ArrowUpRight size={18} />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{t.title}</p>
                        <p className="text-xs text-muted">
                          {t.category?.name} · {t.date}
                        </p>
                      </div>

                      <span
                        className={`whitespace-nowrap text-sm font-semibold ${
                          isIncome ? 'text-gain' : 'text-loss'
                        }`}
                      >
                        {isIncome ? '+' : '-'} {formatRupiah(t.amount)}
                      </span>
                      <ChevronRight size={16} className="shrink-0 text-muted" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </div>
  )
}