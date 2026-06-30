import { apiPost, apiGet, setToken, clearToken } from './client'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

export async function adminLogin(email, password) {
  const res = await fetch(`${BASE}/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || 'Login failed')
  }
  const data = await res.json()
  setToken(data.token)
  localStorage.setItem('admin_user', JSON.stringify(data.user))
  if (data.refreshToken) localStorage.setItem('admin_refresh_token', data.refreshToken)
  return data
}

export async function validateSession() {
  return apiGet('/auth/validate')
}

export async function getAdminProfile() {
  return apiGet('/admin/auth/me')
}

export function adminLogout() {
  clearToken()
  window.location.href = '/admin/login'
}

export function getAdminUser() {
  try {
    const raw = localStorage.getItem('admin_user')
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}
