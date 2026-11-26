import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import api from '../services/api'
import MonthYearPicker from '../components/MonthYearPicker'
import { formatCompact, formatRupiah, monthNames, monthShort } from '../utils/format'

const COLORS = [
  '#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed',
  '#0891b2', '#db2777', '#65a30d', '#ea580c',
]


export default function Analytics() {
  const now = new Date()

  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    api
      .get('/analytics', { params: { month, year } })
      .then((res) => {
        if (cancelled) return
        setData(res.data.data)
        setError('')
      })
      .catch(() => {
        if (!cancelled) setError('Gagal memuat analytics')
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

  const trend = data
    ? data.monthly_trend.map((m) => ({
        name: monthShort[m.month - 1],
        Pemasukan: m.income,
        Pengeluaran: m.expense,
      }))
    : []

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Analytics</h1>

        <MonthYearPicker month={month} year={year} onChange={handlePeriodChange} />
      </div>

      {error && (
        <p className="mt-4 rounded bg-red-100 p-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && <p className="mt-4 text-muted">Memuat...</p>}

      {!loading && data && (
        <div className="mt-4 space-y-6">
          <section className="rounded border bg-surface p-4 shadow">
            <h2 className="font-semibold">
              Pengeluaran per Kategori ({monthNames[month - 1]} {year})
            </h2>

            {data.expense_by_category.length === 0 ? (
              <p className="mt-2 text-muted">
                Belum ada pengeluaran di bulan ini.
              </p>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.expense_by_category}
                      dataKey="total"
                      nameKey="category"
                      outerRadius={100}
                    >
                      {data.expense_by_category.map((item, i) => (
                        <Cell
                          key={item.category_id}
                          fill={COLORS[i % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatRupiah(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <section className="rounded border bg-surface p-4 shadow">
            <h2 className="font-semibold">Tren Bulanan ({year})</h2>
            <div className="mt-2 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={formatCompact} />
                  <Tooltip formatter={(value) => formatRupiah(value)} />
                  <Legend />
                  <Bar dataKey="Pemasukan" fill="#16a34a" />
                  <Bar dataKey="Pengeluaran" fill="#dc2626" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}