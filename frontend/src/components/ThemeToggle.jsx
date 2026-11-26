import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { applyTheme, getInitialTheme, saveTheme } from '../utils/theme'

export default function ThemeToggle({ withLabel = false }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const label = theme === 'dark' ? 'Mode terang' : 'Mode gelap'

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
    saveTheme(next)
  }

  return (
    <button
      onClick={toggle}
      title={label}
      aria-label="Ganti tema"
      className={
        withLabel
          ? 'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-soft'
          : 'grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-soft'
      }
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      {withLabel && label}
    </button>
  )
}