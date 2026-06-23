import { apiGet } from './client'

export async function getTrends() {
  return apiGet('/trends')
}

export async function getTrendById(id) {
  return apiGet('/trends/' + id)
}
