import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, SlidersHorizontal } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'
import Skeleton from '../components/Skeleton'
import TransactionForm from '../components/TransactionForm'
import TransactionFilters from '../components/TransactionFilters'
import { formatRupiah } from '../utils/format'

export default function Transactions() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryString = searchParams.toString()
  const categoryId = searchParams.get('category_id')
  const filters = {
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || '',
    from: searchParams.get('from') || '',
    to: searchParams.get('to') || '',
  }

  const [transactions, setTransactions] = useState([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [categoryName, setCategoryName] = useState('')
  const hasFilters = Object.values(filters).some(Boolean)
  const [showFilters, setShowFilters] = useState(hasFilters)

  // Ambil nama kategori untuk ditampilkan di keterangan filter.
  useEffect(() => {
    if (!categoryId) return

    api.get('/categories').then((res) => {
      const found = res.data.data.find((c) => String(c.id) === categoryId)
      setCategoryName(found ? found.name : '')
    })
  }, [categoryId])

  useEffect(() => {
    let cancelled = false
    const params = Object.fromEntries(new URLSearchParams(queryString))

    api
      .get('/transactions', { params: { ...params, page } })
      .then((res) => {
        if (cancelled) return
        setTransactions(res.data.data)
        setLastPage(res.data.last_page)
        setError('')
      })
      .catch(() => {
        if (!cancelled) setError('Gagal memuat transaksi')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [page, reloadKey, queryString])

  const goToPage = (newPage) => {
    setLoading(true)
    setPage(newPage)
  }

  const applyFilters = (values) => {
    const next = new URLSearchParams()
    if (categoryId) next.set('category_id', categoryId)
    Object.entries(values).forEach(([key, value]) => {
      if (value) next.set(key, value)
    })

    setLoading(true)
    setPage(1)
    setReloadKey((k) => k + 1)
    setSearchParams(next)
  }

  const resetFilters = () => {
    setLoading(true)
    setPage(1)
    setReloadKey((k) => k + 1)
    setSearchParams({})
  }

  const handleExport = async () => {
    try {
      const res = await api.get('/transactions/export', {
        params: {
          from: searchParams.get('from') || undefined,
          to: searchParams.get('to') || undefined,
        },
        responseType: 'blob',
      })

      const url = window.URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = url
      link.download = 'transaksi.csv'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      toast.error('Gagal mengunduh CSV')
    }
  }

  const closeForm = () => {
    setShowForm(false)
    setEditing(null)
  }

  const handleSaved = () => {
    const wasEditing = editing !== null
    toast.success(wasEditing ? 'Transaksi diperbarui' : 'Transaksi ditambahkan')   // <-- baris baru
    closeForm()
    setLoading(true)
    if (!wasEditing) setPage(1)
    setReloadKey((k) => k + 1)
  }

  const handleDelete = async (t) => {
    if (!window.confirm(`Hapus transaksi "${t.title}"?`)) return

    try {
      await api.delete(`/transactions/${t.id}`)
      toast.success('Transaksi dihapus')   // <-- baris baru
      setLoading(true)
      if (transactions.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        setReloadKey((k) => k + 1)
      }
    } catch {
      toast.error('Gagal menghapus transaksi')   // <-- ganti dari setError(...)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Transactions</h1>

        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters((s) => !s)}
            title="Filter"
            aria-label="Filter"
            className={`relative flex items-center gap-1 rounded border px-3 py-1 ${
              showFilters ? 'border-brand-600 bg-brand-50 text-brand-700' : ''
            }`}
          >
            <SlidersHorizontal size={16} />
            <span className="hidden sm:inline">Filter</span>
            {hasFilters && (
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-brand-600" />
            )}
          </button>

          <button
            onClick={handleExport}
            title="Export CSV"
            aria-label="Export CSV"
            className="flex items-center gap-1 rounded border px-3 py-1"
          >
            <Download size={16} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {!showForm && !editing && (
            <button
              onClick={() => setShowForm(true)}
              className="rounded bg-brand-600 px-3 py-1 text-white"
            >
              + Tambah Transaksi
            </button>
          )}
        </div>
      </div>

      {showFilters && (
        <TransactionFilters
          key={queryString}
          initial={filters}
          onApply={applyFilters}
          onReset={resetFilters}
        />
      )}
      {categoryId && (
        <div className="mt-4 flex items-center justify-between rounded bg-brand-50 p-3 text-sm text-brand-700">
          <span>
            Menampilkan transaksi kategori:{' '}
            <strong>{categoryName || `#${categoryId}`}</strong>
          </span>
          <button onClick={resetFilters} className="underline">
            Hapus filter
          </button>
        </div>
      )}

      {(showForm || editing) && (
        <TransactionForm
          key={editing?.id ?? 'new'}
          transaction={editing}
          onSuccess={handleSaved}
          onCancel={closeForm}
        />
      )}

      {error && (
        <p className="mt-4 rounded bg-red-100 p-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && (
        <div className="mt-4 space-y-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <Skeleton key={n} className="h-10 w-full" />
          ))}
        </div>
      )}

      {!loading && !error && transactions.length === 0 && (
        <p className="mt-4 text-gray-500">
          {queryString
            ? 'Tidak ada transaksi yang cocok dengan filter.'
            : 'Belum ada transaksi.'}
        </p>
      )}

      {!loading && transactions.length > 0 && (
        <>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse overflow-hidden rounded bg-white text-left text-sm shadow">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2">Tanggal</th>
                  <th className="p-2">Judul</th>
                  <th className="p-2">Kategori</th>
                  <th className="p-2">Jenis</th>
                  <th className="p-2 text-right">Nominal</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} className="border-t">
                    <td className="p-2">{t.date}</td>
                    <td className="p-2">{t.title}</td>
                    <td className="p-2">{t.category?.name}</td>
                    <td className="p-2">
                      {t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                    </td>
                    <td
                      className={`p-2 text-right font-semibold whitespace-nowrap ${
                        t.type === 'income' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {t.type === 'income' ? '+' : '-'} {formatRupiah(t.amount)}
                    </td>
                    <td className="p-2 text-right whitespace-nowrap">
                      <button
                        onClick={() => {
                          setShowForm(false)
                          setEditing(t)
                        }}
                        className="mr-3 text-sm text-brand-600 underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(t)}
                        className="text-sm text-red-600 underline"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              className="rounded border px-3 py-1 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <span className="text-sm text-gray-600">
              Halaman {page} dari {lastPage}
            </span>
            <button
              onClick={() => goToPage(page + 1)}
              disabled={page >= lastPage}
              className="rounded border px-3 py-1 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </>
      )}
    </div>
  )
}