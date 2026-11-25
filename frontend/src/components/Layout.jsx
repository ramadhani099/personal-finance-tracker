import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import api from '../services/api'

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/budgets', label: 'Budgets' },
  { to: '/categories', label: 'Categories' },
  { to: '/settings', label: 'Settings' },
]

export default function Layout() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handleLogout = async () => {
    try {
      await api.post('/logout')
    } catch {
      // Token mungkin sudah tidak valid di server, tetap lanjut keluar.
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      navigate('/login')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
          <span className="font-bold text-blue-600">Finance Tracker</span>

          {/* Menu untuk layar lebar */}
          <nav className="hidden gap-4 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  isActive ? 'font-semibold text-blue-600' : 'text-gray-600'
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-gray-600 sm:inline">
              {user.name}
            </span>
            <button
              onClick={handleLogout}
              className="rounded bg-red-600 px-3 py-1 text-sm text-white"
            >
              Logout
            </button>
            <button
              onClick={() => setOpen(!open)}
              className="rounded p-1 text-gray-600 md:hidden"
              aria-label="Buka menu"
              aria-expanded={open}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Menu untuk layar kecil (hamburger) */}
        {open && (
          <nav className="flex flex-col border-t md:hidden">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 ${
                    isActive
                      ? 'bg-blue-50 font-semibold text-blue-600'
                      : 'text-gray-700'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-5xl p-4">
        <Outlet />
      </main>
    </div>
  )
}