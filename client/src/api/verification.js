import { apiPost } from './client'

export function verifyEmail(token) {
  return apiPost('/verify-email', { token })
}
