import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function AuthField({ icon: Icon, error, type = 'text', ...props }) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'

  return (
    <div>
      <div className="relative">
        <Icon
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          {...props}
          type={isPassword && show ? 'text' : type}
          className="w-full rounded-xl border bg-page/50 py-2.5 pl-10 pr-10 outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-500"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
            className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-ink"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-loss">{error}</p>}
    </div>
  )
}