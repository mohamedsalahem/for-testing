import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getAdminUser, adminLogout as doLogout, validateSession } from '../api/auth'

const AdminContext = createContext(null)

function isTokenExpired(token) {
  if (!token) return true
  try {
    const payload = token.split('.')[1]
    const padded = payload.replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(padded))
    return exp * 1000 < Date.now()
  } catch {
    return true
  }
}

export function AdminProvider({ children }) {
  const [user, setUser] = useState(getAdminUser)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('admin_token')
    if (!token || isTokenExpired(token)) {
      if (token && isTokenExpired(token)) doLogout()
      setLoading(false)
      return
    }
    validateSession()
      .then(data => {
        if (data.valid) {
          const u = data.user
          setUser(u)
          localStorage.setItem('admin_user', JSON.stringify(u))
        } else {
          doLogout()
        }
      })
      .catch(() => doLogout())
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback((userData) => {
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    doLogout()
  }, [])

  return (
    <AdminContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider')
  return ctx
}
