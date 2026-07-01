const notificationService = require('../services/notification.service')
const { notificationListToDTO, notificationToDTO } = require('../dto/notification.dto')

async function list(req, res) {
  try {
    const { page, limit } = req.query
    const result = await notificationService.getNotifications(req.user.id, { page, limit })
    res.json(notificationListToDTO(result.notifications, result.pagination))
  } catch (err) {
    req.log.error('Error listing notifications: ' + err.message)
    res.status(500).json({ error: 'Failed to load notifications' })
  }
}

async function getUnreadCount(req, res) {
  try {
    const count = await notificationService.getUnreadCount(req.user.id)
    res.json({ unreadCount: count })
  } catch (err) {
    req.log.error('Error fetching unread count: ' + err.message)
    res.status(500).json({ error: 'Failed to fetch unread count' })
  }
}

async function markAsRead(req, res) {
  try {
    const result = await notificationService.markAsRead(req.user.id, req.params.id)
    if (!result) {
      return res.status(404).json({ error: 'Notification not found' })
    }
    res.json(result)
  } catch (err) {
    req.log.error('Error marking notification as read: ' + err.message)
    res.status(500).json({ error: 'Failed to mark notification as read' })
  }
}

async function markAllAsRead(req, res) {
  try {
    const result = await notificationService.markAllAsRead(req.user.id)
    res.json(result)
  } catch (err) {
    req.log.error('Error marking all as read: ' + err.message)
    res.status(500).json({ error: 'Failed to mark all as read' })
  }
}

async function remove(req, res) {
  try {
    const result = await notificationService.remove(req.user.id, req.params.id)
    if (!result) {
      return res.status(404).json({ error: 'Notification not found' })
    }
    res.json(result)
  } catch (err) {
    req.log.error('Error deleting notification: ' + err.message)
    res.status(500).json({ error: 'Failed to delete notification' })
  }
}

module.exports = {
  list,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  remove,
}
