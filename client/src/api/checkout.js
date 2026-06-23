import { apiGet, apiPost } from './client'

export async function getShippingOptions() {
  return apiGet('/checkout/shipping')
}

export async function calculateCheckout(data) {
  return apiPost('/checkout/calculate', data)
}

export async function createOrder(data) {
  return apiPost('/checkout', data)
}
