import { apiPost } from './client'

export async function submitSponsor(data) {
  return apiPost('/sponsor', data)
}
