import { apiGet, apiPost, apiDelete } from './client'

export async function getWishlist() {
  return apiGet('/wishlist')
}

export async function addToWishlist(productId) {
  return apiPost('/wishlist/items', { productId })
}

export async function removeWishlistItem(itemId) {
  return apiDelete('/wishlist/items/' + itemId)
}

export async function removeWishlistItems(ids) {
  return apiDelete('/wishlist/items', { ids })
}

export async function clearWishlist() {
  return apiDelete('/wishlist/all')
}
