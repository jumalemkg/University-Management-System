import { useNavigate } from 'react-router-dom'
import { FiMenu, FiLogOut } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext.jsx'

export default function Navbar({ onMenuClick }) {
  const { username, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const initial = (username || '?').charAt(0).toUpperCase()

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div className="h-0.5 w-full bg-gold" />
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <FiMenu size={20} />
        </button>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800">{username}</p>
            <p className="text-xs text-neutral">{role}</p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-gold">
            {initial}
          </span>
          <button type="button" onClick={handleLogout} className="btn-ghost btn-sm">
            <FiLogOut size={15} />
            <span className="hidden sm:inline">Log out</span>
          </button>
        </div>
      </div>
    </header>
  )
}
