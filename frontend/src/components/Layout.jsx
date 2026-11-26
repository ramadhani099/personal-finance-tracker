import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  PieChart,
  Settings,
  Tags,
  Target,
} from 'lucide-react'
import api from '../services/api'
import ThemeToggle from './ThemeToggle'

const links = [
  { to: '/dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', short: 'Transaksi', icon: ArrowLeftRight },
  { to: '/analytics', label: 'Analytics', short: 'Analitik', icon: PieChart },
  { to: '/budgets', label: 'Budgets', short: 'Budget', icon: Target },
  { to: '/categories', label: 'Categories', short: 'Kategori', icon: Tags },
]

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {}
  } catch {
    return {}
  }
}

export default function Layout() {
  const navigate = useNavigate()
  const user = getUser()
  const [loggingOut, setLoggingOut] = useState(false)
  const initial = (user.name || '?').charAt(0).toUpperCase()

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await api.post('/logout')
    } catch {
      // token sudah tidak valid di server, tetap lanjut keluar
    }
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 font-bold text-brand-700"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white">
              F
            </span>
            <span className="whitespace-nowrap">Finance Tracker</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-muted hover:bg-soft'
                  }`
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/settings"
              title="Settings"
              className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-soft"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                {initial}
              </span>
              <span className="hidden text-sm font-medium sm:inline">
                {user.name}
              </span>
            </Link>

            <ThemeToggle />

            <Link
              to="/settings"
              title="Settings"
              className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-soft"
            >
              <Settings size={18} />
            </Link>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              title="Logout"
              className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 md:pb-10">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface md:hidden">
        <ul className="mx-auto flex max-w-md justify-around px-2 py-2">
          {links.map(({ to, short, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 rounded-xl px-3 py-1 text-[11px] font-medium ${
                    isActive ? 'text-brand-600' : 'text-muted'
                  }`
                }
              >
                <Icon size={20} />
                {short}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}