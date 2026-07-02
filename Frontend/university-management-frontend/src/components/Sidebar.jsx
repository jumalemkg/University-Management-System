import { NavLink } from 'react-router-dom'
import {
  FiGrid,
  FiLayers,
  FiUsers,
  FiBookOpen,
  FiClipboard,
  FiEdit3,
  FiAward,
  FiShield,
  FiFileText,
  FiX,
} from 'react-icons/fi'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/departments', label: 'Departments', icon: FiLayers },
  { to: '/students', label: 'Students', icon: FiUsers },
  { to: '/courses', label: 'Courses', icon: FiBookOpen },
  { to: '/enrollments', label: 'Enrollments', icon: FiClipboard },
  { to: '/exams', label: 'Exams', icon: FiEdit3 },
  { to: '/exam-results', label: 'Exam Results', icon: FiAward },
  { to: '/users', label: 'Users', icon: FiShield },
  { to: '/reports', label: 'Reports', icon: FiFileText },
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-primary text-white transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold text-primary">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M12 3 22 8 12 13 2 8z" />
                <path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5l-6 3z" opacity="0.65" />
              </svg>
            </span>
            <div className="leading-tight">
              <p className="font-serif text-base font-bold tracking-wide">University</p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-gold">Admin Panel</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <FiX size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-6">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/10 text-gold'
                    : 'text-white/75 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r bg-gold transition-opacity ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <Icon size={18} className="shrink-0" />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 px-5 py-4 text-[11px] text-white/45">
          Jamhuriya University · 2026
        </div>
      </aside>
    </>
  )
}
