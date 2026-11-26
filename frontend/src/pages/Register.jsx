import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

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
    <div className="mx-auto mt-16 max-w-sm p-6">
      <h1 className="text-2xl font-bold">Register</h1>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        {message && (
          <p className="rounded bg-red-100 p-2 text-sm text-red-700">{message}</p>
        )}

        <div>
          <input
            name="name"
            placeholder="Nama"
            value={form.name}
            onChange={handleChange}
            className="w-full rounded border border-gray-300 p-2"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name[0]}</p>
          )}
        </div>

        <div>
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className="w-full rounded border border-gray-300 p-2"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email[0]}</p>
          )}
        </div>

        <div>
          <input
            name="password"
            type="password"
            placeholder="Password (minimal 8 karakter)"
            value={form.password}
            onChange={handleChange}
            className="w-full rounded border border-gray-300 p-2"
          />
          {errors.password && (
            <p className="mt-1 text-sm text-red-600">{errors.password[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-brand-600 p-2 font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'Memproses...' : 'Daftar'}
        </button>
      </form>

      <p className="mt-4 text-sm">
        Sudah punya akun?{' '}
        <Link to="/login" className="text-brand-600 underline">
          Login
        </Link>
      </p>
    </div>
  )
}