import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
import TransactionForm from '../components/TransactionForm'
import { formatRupiah } from '../utils/format'


export default function Transactions() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryId = searchParams.get('category_id')

  const [transactions, setTransactions] = useState([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [categoryName, setCategoryName] = useState('')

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

    api
      .get('/transactions', {
        params: { page, category_id: categoryId || undefined },
      })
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
  }, [page, reloadKey, categoryId])

  const goToPage = (newPage) => {
    setLoading(true)
    setPage(newPage)
  }

  const clearFilter = () => {
    setLoading(true)
    setPage(1)
    setSearchParams({})
  }

  const closeForm = () => {
    setShowForm(false)
    setEditing(null)
  }

  const handleSaved = () => {
    const wasEditing = editing !== null
    closeForm()
    setLoading(true)
    if (!wasEditing) setPage(1)
    setReloadKey((k) => k + 1)
  }

  const handleDelete = async (t) => {
    if (!window.confirm(`Hapus transaksi "${t.title}"?`)) return

    try {
      await api.delete(`/transactions/${t.id}`)
      setLoading(true)
      if (transactions.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        setReloadKey((k) => k + 1)
      }
    } catch {
      setError('Gagal menghapus transaksi')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Transactions</h1>
        {!showForm && !editing && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded bg-blue-600 px-3 py-1 text-white"
          >
            + Tambah Transaksi
          </button>
        )}
      </div>

      {categoryId && (
        <div className="mt-4 flex items-center justify-between rounded bg-blue-50 p-3 text-sm text-blue-800">
          <span>
            Menampilkan transaksi kategori:{' '}
            <strong>{categoryName || `#${categoryId}`}</strong>
          </span>
          <button onClick={clearFilter} className="underline">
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

      {loading && <p className="mt-4 text-gray-500">Memuat...</p>}

      {!loading && !error && transactions.length === 0 && (
        <p className="mt-4 text-gray-500">
          {categoryId
            ? 'Belum ada transaksi di kategori ini.'
            : 'Belum ada transaksi.'}
        </p>
      )}

      {!loading && transactions.length > 0 && (
        <>
          <table className="mt-4 w-full border-collapse overflow-hidden rounded bg-white text-left text-sm shadow">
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
                    className={`p-2 text-right font-semibold ${
                      t.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'} {formatRupiah(t.amount)}
                  </td>
                  <td className="p-2 text-right">
                    <button
                      onClick={() => {
                        setShowForm(false)
                        setEditing(t)
                      }}
                      className="mr-3 text-sm text-blue-600 underline"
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