import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  History,
  LayoutDashboard,
  LogOut,
  PieChart,
  PiggyBank,
  Plus,
  Settings,
  Tags,
  Target,
} from 'lucide-react'
import api from '../services/api'
import ThemeToggle from './ThemeToggle'

const links = [
  { to: '/dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard },
  { to: '/transactions', label: 'History', short: 'History', icon: History },
  { to: '/analytics', label: 'Analytics', short: 'Analitik', icon: PieChart },
  { to: '/budgets', label: 'Budgets', short: 'Budget', icon: Target },
  { to: '/categories', label: 'Categories', short: 'Kategori', icon: Tags },
  { to: '/goals', label: 'Goals', short: 'Goals', icon: PiggyBank },
]

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {}
  } catch {
    return {}
  }
}

const mobileLinks = links.filter((l) => !['/categories', '/goals'].includes(l.to))

function MobileLink({ to, short, icon: Icon }) {
  return (
    <li>
      <NavLink
        to={to}
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 py-1 text-[11px] font-medium ${
            isActive ? 'text-brand-600' : 'text-muted'
          }`
        }
      >
        <Icon size={20} />
        {short}
      </NavLink>
    </li>
  )
}

const sideLink = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:bg-soft'
  }`

function Logo() {
  return (
    <Link
      to="/dashboard"
      className="flex items-center gap-2 font-bold text-brand-700"
    >
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white">
        F
      </span>
      <span className="whitespace-nowrap">Finance Tracker</span>
    </Link>
  )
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
    <div className="min-h-screen text-ink">
      {/* Sidebar: hanya layar lebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface p-4 lg:flex">
        <div className="px-2">
          <Logo />
        </div>

        <div className="mt-6 flex flex-col items-center rounded-2xl bg-soft p-4 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-100 text-xl font-semibold text-brand-700">
            {initial}
          </span>
          <p className="mt-2 max-w-full truncate font-semibold">{user.name}</p>
          <p className="max-w-full truncate text-xs text-muted">{user.email}</p>
        </div>
        <Link
          to="/transactions/new"
          className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 hover:bg-brand-500"
        >
          <Plus size={18} />
          Tambah Transaksi
        </Link>
        <nav className="mt-6 flex-1 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={sideLink}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-line pt-4">
          <ThemeToggle withLabel />
          <NavLink to="/settings" className={sideLink}>
            <Settings size={18} />
            Settings
          </NavLink>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-red-500/10 hover:text-loss disabled:opacity-50"
          >
            <LogOut size={18} />
            Log out
          </button>
        </div>
      </aside>

      {/* Header atas: hanya HP dan tablet */}
      <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <Logo />
          <div className="flex items-center gap-1">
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
              title="Log out"
              className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-red-500/10 hover:text-loss disabled:opacity-50"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="lg:pl-64">
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 lg:px-8 lg:pb-10 lg:pt-8">
          <Outlet />
        </main>
      </div>

            {/* Bar bawah: hanya HP dan tablet */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface lg:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-5 px-2 py-2">
          {mobileLinks.slice(0, 2).map((item) => (
            <MobileLink key={item.to} {...item} />
          ))}
          <li className="relative">
            <Link
              to="/transactions/new"
              aria-label="Tambah transaksi"
              className="absolute -top-8 left-1/2 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-500/40 ring-4 ring-page hover:bg-brand-500"
            >
              <Plus size={26} />
            </Link>
          </li>
          {mobileLinks.slice(2).map((item) => (
            <MobileLink key={item.to} {...item} />
          ))}
        </ul>
      </nav>
    </div>
  )
}