import { apiGet, apiPost } from './client'

export async function getProducts(params) {
  const query = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiGet('/products' + query)
}

export async function getProduct(id) {
  return apiGet('/products/' + id)
}

export async function getProductBySlug(slug) {
  return apiGet('/products/slug/' + slug)
}

export async function getRelatedProducts(productId) {
  return apiGet('/products/' + productId + '/related')
}

export async function getProductFilters() {
  return apiGet('/products/filters')
}

export async function getFeaturedProducts() {
  return apiGet('/products/featured')
}

export async function recordProductView(productId) {
  return apiPost('/products/' + productId + '/view', {})
}

export async function getRecentlyViewed() {
  return apiGet('/products/recently-viewed')
}
