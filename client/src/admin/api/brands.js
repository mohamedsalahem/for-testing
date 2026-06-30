import { apiGet, apiPost, apiPut, apiDelete } from './client'

export const getBrands = (params) => apiGet('/brands', params)
export const getAllBrands = () => apiGet('/brands/all')
export const getBrand = (id) => apiGet(`/brands/${id}`)
export const createBrand = (data) => apiPost('/brands', data)
export const updateBrand = (id, data) => apiPut(`/brands/${id}`, data)
export const deleteBrand = (id) => apiDelete(`/brands/${id}`)
