import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import TransactionForm from '../components/TransactionForm'

export default function AddTransaction() {
  const navigate = useNavigate()

  const handleSuccess = () => {
    toast.success('Transaksi ditambahkan')
    navigate('/transactions')
  }

  return (
    <div className="mx-auto max-w-lg">
      <Link
        to="/transactions"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft size={18} /> Kembali ke History
      </Link>

      <TransactionForm
        onSuccess={handleSuccess}
        onCancel={() => navigate('/transactions')}
      />
    </div>
  )
}