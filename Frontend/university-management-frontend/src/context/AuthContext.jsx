import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { jwtDecode } from 'jwt-decode'

const AuthContext = createContext(null)

function isTokenValid(token) {
  if (!token) return false
  try {
    const decoded = jwtDecode(token)
    if (!decoded?.exp) return true
    return decoded.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [username, setUsername] = useState(() => localStorage.getItem('username'))
  const [role, setRole] = useState(() => localStorage.getItem('role'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('token')
    if (stored && !isTokenValid(stored)) {
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      localStorage.removeItem('role')
      setToken(null)
      setUsername(null)
      setRole(null)
    }
    setLoading(false)
  }, [])

  function login({ token, username, role }) {
    localStorage.setItem('token', token)
    localStorage.setItem('username', username)
    localStorage.setItem('role', role)
    setToken(token)
    setUsername(username)
    setRole(role)
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    localStorage.removeItem('role')
    setToken(null)
    setUsername(null)
    setRole(null)
  }

  const value = useMemo(
    () => ({
      token,
      username,
      role,
      loading,
      isAuthenticated: isTokenValid(token),
      login,
      logout,
    }),
    [token, username, role, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
