import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, User } from 'lucide-react'
import api from '../services/api'
import AuthLayout from '../components/AuthLayout'
import AuthField from '../components/AuthField'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setMessage('')
    setLoading(true)

    try {
      await api.post('/register', form)
      navigate('/login', {
        state: { message: 'Registrasi berhasil, silakan login' },
      })
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors)
      } else {
        setMessage(err.response?.data?.message || 'Terjadi kesalahan, coba lagi')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Buat akun baru"
      subtitle="Mulai catat keuanganmu hari ini"
      footer={
        <>
          Sudah punya akun?{' '}
          <Link to="/login" className="font-medium text-brand-700 hover:underline">
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {message && (
          <p className="rounded-xl bg-loss/15 p-3 text-sm text-loss">{message}</p>
        )}

        <AuthField
          icon={User}
          name="name"
          placeholder="Nama"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name?.[0]}
        />

        <AuthField
          icon={Mail}
          name="email"
          type="email"
          placeholder="Email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email?.[0]}
        />

        <AuthField
          icon={Lock}
          name="password"
          type="password"
          placeholder="Password (minimal 8 karakter)"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password?.[0]}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-brand-600 py-2.5 font-semibold text-white shadow-lg shadow-brand-500/30 hover:bg-brand-500 disabled:opacity-50"
        >
          {loading ? 'Memproses...' : 'Daftar'}
        </button>
      </form>
    </AuthLayout>
  )
}