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
import Skeleton from '../components/Skeleton'
import { formatCompact, formatRupiah, monthNames, monthShort } from '../utils/format'

const COLORS = [
  '#7c5cfc', '#b6f23a', '#f59e0b', '#38bdf8',
  '#ff6b7a', '#2dd4bf', '#e879f9', '#a3e635',
]

const tooltipStyle = {
  contentStyle: {
    background: 'var(--surface)',
    border: '1px solid var(--line)',
    borderRadius: 12,
    color: 'var(--ink)',
    boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
  },
  itemStyle: { color: 'var(--ink)' },
  labelStyle: { color: 'var(--muted)', marginBottom: 4 },
}

function SkeletonBlock({ className }) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <Skeleton className="h-full w-full" />
    </div>
  )
}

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
        Pemasukan: Number(m.income),
        Pengeluaran: Number(m.expense),
      }))
    : []

  const categories = data
    ? data.expense_by_category.map((c) => ({ ...c, total: Number(c.total) }))
    : []
  const totalExpense = categories.reduce((sum, c) => sum + c.total, 0)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Analytics</h1>

        <MonthYearPicker month={month} year={year} onChange={handlePeriodChange} />
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-loss/15 p-3 text-sm text-loss">
          {error}
        </p>
      )}

      {loading && (
        <div className="mt-5 space-y-5">
          <SkeletonBlock className="h-80 rounded-2xl" />
          <SkeletonBlock className="h-80 rounded-2xl" />
        </div>
      )}

      {!loading && data && (
        <div className="mt-5 space-y-5">
          <section className="rounded-2xl border bg-surface p-5 shadow-sm">
            <h2 className="font-semibold">
              Pengeluaran per Kategori
              <span className="ml-2 text-sm font-normal text-muted">
                {monthNames[month - 1]} {year}
              </span>
            </h2>

            {categories.length === 0 ? (
              <p className="mt-3 text-muted">
                Belum ada pengeluaran di bulan ini.
              </p>
            ) : (
              <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
                <div className="relative h-56 w-56 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categories}
                        dataKey="total"
                        nameKey="category"
                        innerRadius="62%"
                        outerRadius="92%"
                        paddingAngle={3}
                        cornerRadius={6}
                        stroke="none"
                      >
                        {categories.map((item, i) => (
                          <Cell
                            key={item.category_id}
                            fill={COLORS[i % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => formatRupiah(value)}
                        {...tooltipStyle}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xs text-muted">Total</span>
                    <span className="text-sm font-bold">
                      {formatRupiah(totalExpense)}
                    </span>
                  </div>
                </div>

                <ul className="w-full space-y-3">
                  {categories.map((item, i) => (
                    <li
                      key={item.category_id}
                      className="flex items-center gap-3 text-sm"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: COLORS[i % COLORS.length] }}
                      />
                      <span className="min-w-0 flex-1 truncate">{item.category}</span>
                      <span className="text-xs text-muted">
                        {Math.round((item.total / totalExpense) * 100)}%
                      </span>
                      <span className="whitespace-nowrap font-medium">
                        {formatRupiah(item.total)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="rounded-2xl border bg-surface p-5 shadow-sm">
            <h2 className="font-semibold">
              Tren Bulanan
              <span className="ml-2 text-sm font-normal text-muted">{year}</span>
            </h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trend} barGap={4}>
                  <CartesianGrid
                    stroke="var(--line)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    tick={{ fill: 'var(--muted)', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={formatCompact}
                    tick={{ fill: 'var(--muted)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => formatRupiah(value)}
                    cursor={{ fill: 'var(--soft)' }}
                    {...tooltipStyle}
                  />
                  <Legend
                    iconType="circle"
                    formatter={(value) => (
                      <span style={{ color: 'var(--muted)', fontSize: 12 }}>
                        {value}
                      </span>
                    )}
                  />
                  <Bar
                    dataKey="Pemasukan"
                    fill="var(--gain)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={18}
                  />
                  <Bar
                    dataKey="Pengeluaran"
                    fill="var(--loss)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}