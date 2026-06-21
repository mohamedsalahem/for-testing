import { apiGet, apiPost, apiPut } from './client'

export function loginUser(data) {
  return apiPost('/auth/login', data)
}

export function registerUser(data) {
  return apiPost('/auth/register', data)
}

export function googleLogin(credential) {
  return apiPost('/auth/google', { credential })
}

export function getMe() {
  return apiGet('/auth/me')
}

export function updateMe(data) {
  return apiPut('/auth/me', data)
}
