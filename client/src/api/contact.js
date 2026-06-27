import { apiPost } from './client'

export function submitContact(data) {
  return apiPost('/contact', data)
}
