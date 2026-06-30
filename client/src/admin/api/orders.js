import { apiGet, apiPut } from './client'

export const getOrders = (params) => apiGet('/orders', params)
export const getOrder = (id) => apiGet(`/orders/${id}`)
export const updateOrderStatus = (id, status) => apiPut(`/orders/${id}/status`, { status })
