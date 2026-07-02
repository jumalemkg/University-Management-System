import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FiUser, FiLock } from 'react-icons/fi'
import { authService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext.jsx'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname || '/dashboard'

  async function handleSubmit(e) {
    e.preventDefault()
    if (!username.trim() || !password) {
      toast.error('Enter your username and password.')
      return
    }
    setSubmitting(true)
    try {
      const data = await authService.login({ username: username.trim(), password })
      login({ token: data.token, username: data.username, role: data.role })
      toast.success(`Welcome back, ${data.username}.`)
      navigate(from, { replace: true })
    } catch (err) {
      const message =
        err.response?.data?.message || 'Could not sign you in. Check your details and try again.'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.18), transparent 70%)' }}
        />
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold text-primary">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
              <path d="M12 3 22 8 12 13 2 8z" />
              <path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5l-6 3z" opacity="0.65" />
            </svg>
          </span>
          <span className="font-serif text-lg font-bold tracking-wide">University Management</span>
        </div>

        <div className="relative max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Jim'ale University Management System
          </p>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-tight">
            One system for every academic record.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            Manage departments, students, courses, exams, and results from a single, secure admin
            panel.
          </p>
        </div>

        <p className="relative text-xs text-white/45">© 2026 Abdullahi Jumale · Admin Panel</p>
      </div>

      <div className="flex items-center justify-center bg-[#f4f6f9] p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-gold">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M12 3 22 8 12 13 2 8z" />
              </svg>
            </span>
          </div>

          <h2 className="font-serif text-2xl font-bold text-primary">Sign in</h2>
          <p className="mt-1 text-sm text-neutral">Enter your credentials to access the panel.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="username" className="label">
                Username
              </label>
              <div className="relative">
                <FiUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  className="input pl-10"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  className="input pl-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn-dark w-full" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* <div className="mt-6 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-neutral">
            <span className="font-semibold text-slate-700">Demo admin</span> · username{' '}
            <code className="text-secondary">admin</code> · password{' '}
            <code className="text-secondary">Admin@123</code>
          </div> */}
        </div>
      </div>
    </div>
  )
}
