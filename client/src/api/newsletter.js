import { apiPost } from './client'

export function subscribeNewsletter(email) {
  return apiPost('/newsletter', { email })
}
