const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function getItem(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function setItem(key, value) {
  try { localStorage.setItem(key, value); } catch {} 
}

function removeItem(key) {
  try { localStorage.removeItem(key); } catch {}
}

function getToken() {
  return getItem('token');
}

function getRefreshToken() {
  return getItem('refreshToken');
}

function getGuestId() {
  return getItem('guestId');
}

function authHeaders() {
  const token = getToken();
  const refreshToken = getRefreshToken();
  const guestId = getGuestId();
  const headers = { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (refreshToken) {
    headers['X-Refresh-Token'] = refreshToken;
  }
  if (guestId) {
    headers['x-guest-id'] = guestId;
  }
  return headers;
}

function triggerLogout() {
  removeItem('token');
  removeItem('refreshToken');
  removeItem('user');
  removeItem('cart');
  window.dispatchEvent(new CustomEvent('auth:logout'));
}

window.addEventListener('storage', (e) => {
  if (e.key === 'token' || e.key === 'refreshToken' || e.key === 'user') {
    if (!getToken() && !getRefreshToken()) {
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
  }
});

async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: { ...authHeaders(), ...options.headers },
  });

  const newToken = res.headers.get('X-New-Access-Token');
  if (newToken) {
    setItem('token', newToken);
  }

  if (res.status === 401) {
    triggerLogout();
    const err = new Error('Session expired');
    err.status = 401;
    throw err;
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body.error) message = body.error;
    } catch {}
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

async function apiGet(endpoint) {
  return apiFetch(endpoint, { method: 'GET' });
}

async function apiPost(endpoint, data) {
  return apiFetch(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

async function apiPut(endpoint, data) {
  return apiFetch(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

async function apiDelete(endpoint, data) {
  const opts = { method: 'DELETE' };
  if (data) opts.body = JSON.stringify(data);
  return apiFetch(endpoint, opts);
}

export { apiGet, apiPost, apiPut, apiDelete };
