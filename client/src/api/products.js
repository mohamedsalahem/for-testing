import { apiGet } from './client'

export async function getProducts(params) {
  const query = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiGet('/products' + query)
}

export async function getProduct(id) {
  return apiGet('/products/' + id)
}
