import { apiGet } from './client'

export async function getAllBrands() {
  return apiGet('/brands')
}

export async function getBrandsBySegment(segment) {
  return apiGet('/brands?segment=' + segment)
}

export async function getBrands() {
  return apiGet('/brands')
}

export async function getFeaturedBrands() {
  return apiGet('/brands/featured')
}

export async function getBrandBySlug(slug) {
  return apiGet('/brands/' + slug)
}
