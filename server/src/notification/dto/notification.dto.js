function notificationToDTO(notification) {
  if (!notification) return null
  return {
    id: notification.id,
    userId: notification.userId,
    type: notification.type,
    title: notification.title,
    message: notification.message || null,
    entityType: notification.entityType || null,
    entityId: notification.entityId || null,
    icon: notification.icon || null,
    link: notification.link || null,
    read: notification.read || false,
    createdAt: notification.createdAt,
    updatedAt: notification.updatedAt,
  }
}

function notificationListToDTO(notifications, pagination) {
  return {
    notifications: notifications.map(notificationToDTO),
    pagination,
  }
}

module.exports = { notificationToDTO, notificationListToDTO }
