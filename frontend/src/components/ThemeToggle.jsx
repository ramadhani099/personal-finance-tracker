import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { applyTheme, getInitialTheme, saveTheme } from '../utils/theme'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme)

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
    saveTheme(next)
  }

  return (
    <button
      onClick={toggle}
      title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
      aria-label="Ganti tema"
      className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-soft"
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}