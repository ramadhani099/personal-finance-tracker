import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { applyTheme, getInitialTheme, saveTheme } from '../utils/theme'

export default function ThemeToggle({ withLabel = false }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const isDark = theme === 'dark'

  const toggle = () => {
    const next = isDark ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
    saveTheme(next)
  }

  if (withLabel) {
    return (
      <button
        onClick={toggle}
        role="switch"
        aria-checked={isDark}
        aria-label="Dark mode"
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-soft"
      >
        <Moon size={18} />
        <span className="flex-1 text-left">Dark Mode</span>
        <span
          className={`relative h-5 w-9 rounded-full transition-colors ${
            isDark ? 'bg-brand-600' : 'bg-line'
          }`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
              isDark ? 'translate-x-4' : ''
            }`}
          />
        </span>
      </button>
    )
  }

  return (
    <button
      onClick={toggle}
      title={isDark ? 'Light mode' : 'Dark mode'}
      aria-label="Toggle theme"
      className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-soft"
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}