import { apiPost } from './client'

export function loginUser(data) {
  return apiPost('/auth/login', data)
}

export function registerUser(data) {
  return apiPost('/auth/register', data)
}
