import { apiGet, apiPost, apiPut, apiDelete } from './client'

export const getProducts = (params) => apiGet('/products', params)
export const getProduct = (id) => apiGet(`/products/${id}`)
export const createProduct = (data) => apiPost('/products', data)
export const updateProduct = (id, data) => apiPut(`/products/${id}`, data)
export const duplicateProduct = (id) => apiPost(`/products/${id}/duplicate`)
export const deleteProduct = (id) => apiDelete(`/products/${id}`)
