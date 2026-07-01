import { apiGet } from './client'

export async function getSuggestions(query) {
  return apiGet('/products/suggestions?q=' + encodeURIComponent(query))
}

export async function searchProducts(params) {
  const query = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiGet('/products' + query)
}
