import { apiGet, apiPost, apiPut, apiDelete } from './client'

export const getCategories = (params) => apiGet('/categories', params)
export const getAllCategories = () => apiGet('/categories/all')
export const getCategory = (id) => apiGet(`/categories/${id}`)
export const createCategory = (data) => apiPost('/categories', data)
export const updateCategory = (id, data) => apiPut(`/categories/${id}`, data)
export const deleteCategory = (id) => apiDelete(`/categories/${id}`)
