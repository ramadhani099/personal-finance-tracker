import { useState } from 'react'
import api from '../services/api'

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {}
  } catch {
    return {}
  }
}

function Field({ label, type = 'text', value, onChange, error }) {
  return (
    <div>
      <label className="block text-sm font-medium">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        className="mt-1 w-full rounded border p-2"
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
}

export default function Settings() {
  const [user] = useState(getStoredUser)

  const [name, setName] = useState(user.name || '')
  const [email, setEmail] = useState(user.email || '')
  const [profileErrors, setProfileErrors] = useState({})
  const [profileMessage, setProfileMessage] = useState('')
  const [profileLoading, setProfileLoading] = useState(false)

  const emptyPasswords = {
    current_password: '',
    password: '',
    password_confirmation: '',
  }
  const [passwords, setPasswords] = useState(emptyPasswords)
  const [passwordErrors, setPasswordErrors] = useState({})
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  const handleProfile = async (e) => {
    e.preventDefault()
    setProfileLoading(true)
    setProfileErrors({})
    setProfileMessage('')

    try {
      const res = await api.put('/user', { name, email })
      localStorage.setItem('user', JSON.stringify(res.data.user))
      setProfileMessage(res.data.message)
    } catch (err) {
      if (err.response?.status === 422) {
        setProfileErrors(err.response.data.errors || {})
      } else {
        setProfileErrors({ general: ['Terjadi kesalahan, coba lagi'] })
      }
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePassword = async (e) => {
    e.preventDefault()
    setPasswordLoading(true)
    setPasswordErrors({})
    setPasswordMessage('')

    try {
      const res = await api.put('/user/password', passwords)
      setPasswordMessage(res.data.message)
      setPasswords(emptyPasswords)
    } catch (err) {
      if (err.response?.status === 422) {
        setPasswordErrors(err.response.data.errors || {})
      } else {
        setPasswordErrors({ general: ['Terjadi kesalahan, coba lagi'] })
      }
    } finally {
      setPasswordLoading(false)
    }
  }

  const setPasswordField = (key) => (e) =>
    setPasswords({ ...passwords, [key]: e.target.value })

  return (
    <div>
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-gray-600">
        Atur profil dan keamanan akun kamu.
      </p>

      <form
        onSubmit={handleProfile}
        className="mt-6 max-w-md space-y-4 rounded bg-white p-4 shadow"
      >
        <h2 className="text-lg font-semibold">Profil</h2>

        {profileMessage && (
          <p className="rounded bg-green-100 p-2 text-sm text-green-700">
            {profileMessage}
          </p>
        )}
        {profileErrors.general && (
          <p className="rounded bg-red-100 p-2 text-sm text-red-700">
            {profileErrors.general[0]}
          </p>
        )}

        <Field
          label="Nama"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={profileErrors.name?.[0]}
        />
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={profileErrors.email?.[0]}
        />

        <button
          type="submit"
          disabled={profileLoading}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {profileLoading ? 'Menyimpan...' : 'Simpan Profil'}
        </button>
      </form>

      <form
        onSubmit={handlePassword}
        className="mt-6 max-w-md space-y-4 rounded bg-white p-4 shadow"
      >
        <h2 className="text-lg font-semibold">Ganti Password</h2>

        {passwordMessage && (
          <p className="rounded bg-green-100 p-2 text-sm text-green-700">
            {passwordMessage}
          </p>
        )}
        {passwordErrors.general && (
          <p className="rounded bg-red-100 p-2 text-sm text-red-700">
            {passwordErrors.general[0]}
          </p>
        )}

        <Field
          label="Password lama"
          type="password"
          value={passwords.current_password}
          onChange={setPasswordField('current_password')}
          error={passwordErrors.current_password?.[0]}
        />
        <Field
          label="Password baru (minimal 8 karakter)"
          type="password"
          value={passwords.password}
          onChange={setPasswordField('password')}
          error={passwordErrors.password?.[0]}
        />
        <Field
          label="Ulangi password baru"
          type="password"
          value={passwords.password_confirmation}
          onChange={setPasswordField('password_confirmation')}
        />

        <button
          type="submit"
          disabled={passwordLoading}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {passwordLoading ? 'Menyimpan...' : 'Ganti Password'}
        </button>
      </form>
    </div>
  )
}