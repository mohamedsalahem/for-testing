import { apiGet, apiPost, apiPut, apiDelete } from './client'

export async function getCart() {
  return apiGet('/cart')
}

export async function addToCart(productId, size, color, quantity) {
  return apiPost('/cart/items', { productId, size, color, quantity })
}

export async function updateCartItem(itemId, quantity) {
  return apiPut('/cart/items/' + itemId, { quantity })
}

export async function removeCartItem(itemId) {
  return apiDelete('/cart/items/' + itemId)
}

export async function removeCartItems(ids) {
  return apiDelete('/cart/items', { ids })
}

export async function clearCart() {
  return apiDelete('/cart/all')
}
