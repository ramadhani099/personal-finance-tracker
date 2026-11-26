import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownLeft,
  ArrowUpRight,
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

function MiniCard({ icon: Icon, label, value, iconClass, valueClass }) {
  return (
    <div className="rounded-2xl border bg-surface p-4 shadow-sm">
      <span
        className={`grid h-9 w-9 place-items-center rounded-full ${iconClass}`}
      >
        <Icon size={18} />
      </span>
      <p className="mt-3 text-sm text-muted">{label}</p>
      <p className={`mt-1 text-lg font-bold sm:text-xl ${valueClass}`}>
        {formatRupiah(value)}
      </p>
    </div>
  )
}

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const now = new Date()

  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [data, setData] = useState(null)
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

        <MonthYearPicker month={month} year={year} onChange={handlePeriodChange} />
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-100 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && (
        <div className="mt-5 space-y-4">
          <SkeletonBlock className="h-40 rounded-3xl" />
          <div className="grid grid-cols-2 gap-4">
            <SkeletonBlock className="h-28 rounded-2xl" />
            <SkeletonBlock className="h-28 rounded-2xl" />
          </div>
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <SkeletonBlock key={n} className="h-14 rounded-2xl" />
            ))}
          </div>
        </div>
      )}

      {!loading && data && (
        <>
          <div className="relative mt-5 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 p-6 text-white shadow-xl shadow-brand-500/30 ring-1 ring-white/20">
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

          <div className="mt-4 grid grid-cols-2 gap-4">
            <MiniCard
              icon={TrendingUp}
              label="Pemasukan"
              value={data.summary.income}
              iconClass="bg-green-100 text-green-600"
              valueClass="text-green-600"
            />
            <MiniCard
              icon={TrendingDown}
              label="Pengeluaran"
              value={data.summary.expense}
              iconClass="bg-red-100 text-red-600"
              valueClass="text-red-600"
            />
          </div>

          <div className="mt-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Transaksi Terbaru</h2>
            <Link
              to="/transactions"
              className="text-sm font-medium text-brand-600 hover:underline"
            >
              Lihat semua
            </Link>
          </div>

          {data.recent_transactions.length === 0 ? (
            <p className="mt-2 text-muted">Belum ada transaksi.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border bg-surface shadow-sm">
              {data.recent_transactions.map((t) => {
                const isIncome = t.type === 'income'
                return (
                  <li key={t.id} className="flex items-center gap-3 p-4">
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
                        isIncome
                          ? 'bg-green-100 text-green-600'
                          : 'bg-red-100 text-red-600'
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
                        isIncome ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {isIncome ? '+' : '-'} {formatRupiah(t.amount)}
                    </span>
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