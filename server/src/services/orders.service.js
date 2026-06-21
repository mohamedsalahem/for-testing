const prisma = require('../db/prisma')

async function getOrders(userId) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { OrderItem: true },
  })
}

async function getOrderById(userId, orderId) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { OrderItem: true },
  })
  if (!order) {
    throw Object.assign(new Error('Order not found'), { status: 404 })
  }
  return order
}

async function getAllOrders() {
  return prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: { OrderItem: true, User: { select: { id: true, email: true, firstName: true, lastName: true } } },
  })
}

async function getOrderByIdAdmin(orderId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { OrderItem: true, User: { select: { id: true, email: true, firstName: true, lastName: true } } },
  })
  if (!order) {
    throw Object.assign(new Error('Order not found'), { status: 404 })
  }
  return order
}

const VALID_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

async function updateOrderStatus(orderId, status) {
  const order = await prisma.order.findUnique({ where: { id: orderId } })
  if (!order) {
    throw Object.assign(new Error('Order not found'), { status: 404 })
  }
  if (!status || typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
    throw Object.assign(new Error(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`), { status: 400 })
  }
  return prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: { OrderItem: true },
  })
}

module.exports = { getOrders, getOrderById, getAllOrders, getOrderByIdAdmin, updateOrderStatus }
