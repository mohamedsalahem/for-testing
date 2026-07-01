const prisma = require('../../db/prisma')
const crypto = require('crypto')

const NOTIFICATION_SELECT = {
  id: true, userId: true, type: true, title: true, message: true,
  entityType: true, entityId: true, icon: true, link: true,
  read: true, createdAt: true, updatedAt: true,
}

async function create({ userId, type, title, message, entityType, entityId, icon, link }) {
  return prisma.notification.create({
    data: {
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      userId,
      type,
      title,
      message: message || null,
      entityType: entityType || null,
      entityId: entityId || null,
      icon: icon || null,
      link: link || null,
    },
    select: NOTIFICATION_SELECT,
  })
}

async function createWithTx(tx, { userId, type, title, message, entityType, entityId, icon, link }) {
  return tx.notification.create({
    data: {
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      userId,
      type,
      title,
      message: message || null,
      entityType: entityType || null,
      entityId: entityId || null,
      icon: icon || null,
      link: link || null,
    },
    select: NOTIFICATION_SELECT,
  })
}

async function getNotifications(userId, { page = 1, limit = 20 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(100, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const where = { userId }

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      select: NOTIFICATION_SELECT,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, read: false } }),
  ])

  return {
    notifications,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    unreadCount,
  }
}

async function getUnreadCount(userId) {
  return prisma.notification.count({ where: { userId, read: false } })
}

async function markAsRead(userId, notificationId) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
    select: { id: true },
  })
  if (!notification) return null

  await prisma.notification.update({
    where: { id: notificationId },
    data: { read: true },
  })

  return { id: notificationId, read: true }
}

async function markAllAsRead(userId) {
  const result = await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  })
  return { count: result.count }
}

async function remove(userId, notificationId) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
    select: { id: true },
  })
  if (!notification) return null

  await prisma.notification.delete({ where: { id: notificationId } })
  return { id: notificationId, deleted: true }
}

module.exports = {
  create,
  createWithTx,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  remove,
}
