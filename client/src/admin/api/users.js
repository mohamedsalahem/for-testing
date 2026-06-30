import { apiGet, apiPut, apiDelete } from './client'

export const getUsers = (params) => apiGet('/users', params)
export const getUser = (id) => apiGet(`/users/${id}`)
export const updateUser = (id, data) => apiPut(`/users/${id}`, data)
export const deleteUser = (id) => apiDelete(`/users/${id}`)
