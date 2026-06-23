import { apiGet } from './client'

export async function getOrders(params) {
  const query = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiGet('/orders' + query)
}

export async function getOrderById(id) {
  return apiGet('/orders/' + id)
}
