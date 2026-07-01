import { apiGet, apiPatch, apiDelete } from './client'

export async function getNotifications(params = {}) {
  const query = params && Object.keys(params).length > 0
    ? '?' + new URLSearchParams(params).toString()
    : ''
  return apiGet('/notifications' + query)
}

export async function getUnreadCount() {
  return apiGet('/notifications/unread-count')
}

export async function markAsRead(id) {
  return apiPatch(`/notifications/${id}/read`, {})
}

export async function markAllAsRead() {
  return apiPatch('/notifications/read-all', {})
}

export async function deleteNotification(id) {
  return apiDelete(`/notifications/${id}`)
}
