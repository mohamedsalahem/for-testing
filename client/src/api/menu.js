import { apiGet } from './client'

export async function getMenu() {
  return apiGet('/menu')
}

export async function getFooter() {
  return apiGet('/footer')
}