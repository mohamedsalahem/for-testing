import { apiGet } from './client'

export async function getSecurityQuestions() {
  return apiGet('/auth/security-questions')
}

export async function getRegisterData() {
  return apiGet('/auth/register-data')
}