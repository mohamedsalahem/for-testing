import { apiGet, apiPost } from './client'

export async function getOrders(params) {
  const query = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiGet('/orders' + query)
}

export async function getOrderById(id) {
  return apiGet('/orders/' + id)
}

export async function requestReturn(orderId, reason) {
  return apiPost(`/orders/${orderId}/return-request`, { reason })
}

export async function getReturnStatus(orderId) {
  return apiGet(`/orders/${orderId}/return-status`)
}
