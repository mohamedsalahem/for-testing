const ADMIN_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

let isRefreshing = false
let refreshPromise = null

function getToken() {
  return localStorage.getItem('admin_token')
}

function setToken(token) {
  localStorage.setItem('admin_token', token)
}

function getRefreshToken() {
  return localStorage.getItem('admin_refresh_token')
}

function setRefreshToken(rt) {
  localStorage.setItem('admin_refresh_token', rt)
}

function clearToken() {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_user')
  localStorage.removeItem('admin_refresh_token')
}

function decodeJWT(token) {
  try {
    const payload = token.split('.')[1]
    const padded = payload.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

function isTokenExpiringSoon(token, thresholdMs = 30000) {
  const decoded = decodeJWT(token)
  if (!decoded || !decoded.exp) return true
  return decoded.exp * 1000 - Date.now() < thresholdMs
}

async function doRefresh() {
  const rt = getRefreshToken()
  if (!rt) throw new Error('No refresh token')

  const res = await fetch(`${ADMIN_BASE}/admin/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: rt }),
  })

  if (!res.ok) throw new Error('Refresh failed')

  const data = await res.json()
  setToken(data.token)
  if (data.refreshToken) setRefreshToken(data.refreshToken)
}

async function ensureFreshToken() {
  const token = getToken()
  const rt = getRefreshToken()
  if (!token || !rt) return

  if (!isTokenExpiringSoon(token)) return

  if (isRefreshing) return refreshPromise

  isRefreshing = true
  refreshPromise = doRefresh().catch(() => {
    clearToken()
    window.location.href = '/admin/login'
  }).finally(() => {
    isRefreshing = false
    refreshPromise = null
  })

  return refreshPromise
}

async function adminFetch(endpoint, options = {}) {
  const headers = { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...options.headers }

  let token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  let res = await fetch(`${ADMIN_BASE}/admin${endpoint}`, { ...options, headers })

  if (res.status === 401) {
    const rt = getRefreshToken()
    if (rt) {
      if (!isRefreshing) {
        isRefreshing = true
        refreshPromise = doRefresh().catch(() => {
          clearToken()
          window.location.href = '/admin/login'
          throw new Error('Session expired')
        }).finally(() => {
          isRefreshing = false
          refreshPromise = null
        })
      }
      try {
        await refreshPromise
        token = getToken()
        if (token) headers['Authorization'] = `Bearer ${token}`
        res = await fetch(`${ADMIN_BASE}/admin${endpoint}`, { ...options, headers })
        if (res.ok) return res.json()
      } catch {}
    }
    clearToken()
    window.location.href = '/admin/login'
    throw new Error('Session expired')
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || `Request failed (${res.status})`)
  }

  return res.json()
}

function apiGet(endpoint, params = {}) {
  const query = Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')
  const url = query ? `${endpoint}?${query}` : endpoint
  return adminFetch(url)
}

function apiPost(endpoint, data) {
  return adminFetch(endpoint, { method: 'POST', body: JSON.stringify(data) })
}

function apiPut(endpoint, data) {
  return adminFetch(endpoint, { method: 'PUT', body: JSON.stringify(data) })
}

function apiDelete(endpoint) {
  return adminFetch(endpoint, { method: 'DELETE' })
}

export { adminFetch, apiGet, apiPost, apiPut, apiDelete, getToken, setToken, setRefreshToken, clearToken }