const prisma = require('../db/prisma')
const notificationService = require('./notification.service')
const emailService = require('./email.service')
const { AppError } = require('../utils/AppError')
const { createModuleLogger } = require('../utils/logger')

const log = createModuleLogger('orders')

async function getOrders(userId, { page = 1, limit = 10, status, from, to } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(100, Math.max(1, parseInt(limit) || 10))
  const skip = (page - 1) * limit

  const where = { userId }
  if (status && typeof status === 'string') {
    where.status = status
  }
  if (from || to) {
    where.createdAt = {}
    if (from) where.createdAt.gte = new Date(from)
    if (to) where.createdAt.lte = new Date(to)
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: { OrderItem: true },
    }),
    prisma.order.count({ where }),
  ])

  return {
    orders,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }
}

async function getOrderById(userId, orderId) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { OrderItem: true },
  })
  if (!order) {
    throw new AppError('Order not found', 404)
  }
  return order
}

async function getAllOrders({ page = 1, limit = 50 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: { OrderItem: true, User: { select: { id: true, email: true, firstName: true, lastName: true } } },
    }),
    prisma.order.count({ where: { deletedAt: null } }),
  ])
  return { orders, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function getOrderByIdAdmin(orderId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { OrderItem: true, User: { select: { id: true, email: true, firstName: true, lastName: true } } },
  })
  if (!order) {
    throw new AppError('Order not found', 404)
  }
  return order
}

const VALID_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

async function updateOrderStatus(orderId, status) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { User: true, OrderItem: true } })
  if (!order) {
    throw new AppError('Order not found', 404)
  }
  if (!status || typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
    throw new AppError(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`, 400)
  }
  const allowed = ALLOWED_TRANSITIONS[order.status]
  if (!allowed || !allowed.includes(status)) {
    throw new AppError('Invalid order status transition', 400, 'INVALID_STATUS')
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (status === 'cancelled') {
      for (const item of order.OrderItem) {
        if (item.productId) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          })
        }
      }
    }

    return tx.order.update({
      where: { id: orderId },
      data: { status },
      include: { OrderItem: true },
    })
  })

  notificationService.sendOrderStatusUpdate({ id: order.userId }, updated)

  if (order.User && order.User.email) {
    emailService.sendEmail({
      to: order.User.email,
      subject: `Order #${order.id} Status Updated - Family Spirit`,
      html: `<p>Hi ${order.User.firstName || 'there'},</p><p>Your order <strong>#${order.id}</strong> status has been updated to <strong>${status}</strong>.</p>`,
    }).catch((e) => log.error('[EMAIL] Failed to send status update:', e.message))
  }

  return updated
}

module.exports = { getOrders, getOrderById, getAllOrders, getOrderByIdAdmin, updateOrderStatus }
