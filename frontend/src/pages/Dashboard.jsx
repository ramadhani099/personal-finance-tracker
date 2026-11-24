import { useEffect, useState } from 'react'
import { Scale, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import api from '../services/api'
import MonthYearPicker from '../components/MonthYearPicker'
import { formatRupiah } from '../utils/format'



function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded bg-white p-4 shadow">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Icon size={18} />
        {label}
      </div>
      <p className={`mt-2 text-xl font-bold ${color}`}>{formatRupiah(value)}</p>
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-gray-600">Halo, {user.name}!</p>
        </div>

        <MonthYearPicker month={month} year={year} onChange={handlePeriodChange} />
      </div>

      {error && (
        <p className="mt-4 rounded bg-red-100 p-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && <p className="mt-4 text-gray-500">Memuat...</p>}

      {!loading && data && (
        <>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Wallet}
              label="Saldo Total"
              value={data.total_balance}
              color="text-gray-800"
            />
            <StatCard
              icon={TrendingUp}
              label="Pemasukan"
              value={data.summary.income}
              color="text-green-600"
            />
            <StatCard
              icon={TrendingDown}
              label="Pengeluaran"
              value={data.summary.expense}
              color="text-red-600"
            />
            <StatCard
              icon={Scale}
              label="Selisih Bulan Ini"
              value={data.summary.balance}
              color={data.summary.balance < 0 ? 'text-red-600' : 'text-green-600'}
            />
          </div>

          <h2 className="mt-6 font-semibold">Transaksi Terbaru</h2>
          {data.recent_transactions.length === 0 ? (
            <p className="mt-2 text-gray-500">Belum ada transaksi.</p>
          ) : (
            <ul className="mt-2 divide-y rounded bg-white shadow">
              {data.recent_transactions.map((t) => (
                <li key={t.id} className="flex items-center justify-between p-3">
                  <div>
                    <p className="font-medium">{t.title}</p>
                    <p className="text-xs text-gray-500">
                      {t.category?.name} · {t.date}
                    </p>
                  </div>
                  <span
                    className={`font-semibold ${
                      t.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'} {formatRupiah(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}