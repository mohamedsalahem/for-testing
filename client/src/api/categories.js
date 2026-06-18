import { apiGet } from './client'

export async function getCategories() {
  return apiGet('/categories')
}
