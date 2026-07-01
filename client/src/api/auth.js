import { apiGet, apiPost, apiPut, apiDelete } from './client'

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

export function requestPasswordReset(email) {
  return apiPost('/auth/password-reset/request', { email })
}

export function verifySecurityAnswer(email, answer) {
  return apiPost('/auth/password-reset/verify-security-answer', { email, answer })
}

export function resetPassword(token, password) {
  return apiPost('/auth/password-reset/confirm', { token, password })
}

export function changePassword(currentPassword, newPassword) {
  return apiPut('/auth/me/password', { currentPassword, newPassword })
}

export function deleteMyAccount() {
  return apiDelete('/auth/me')
}
