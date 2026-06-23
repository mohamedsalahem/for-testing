import { apiGet, apiPost, apiPut, apiDelete } from './client'

export async function getAddresses() {
  return apiGet('/addresses')
}

export async function createAddress(data) {
  return apiPost('/addresses', data)
}

export async function updateAddress(id, data) {
  return apiPut('/addresses/' + id, data)
}

export async function deleteAddress(id) {
  return apiDelete('/addresses/' + id)
}
