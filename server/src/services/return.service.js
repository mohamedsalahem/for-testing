const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

async function requestReturn(userId, orderId, reason) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
  })
  if (!order) {
    throw new AppError('Order not found', 404)
  }
  if (order.status !== 'delivered') {
    throw new AppError('Only delivered orders can be returned', 400)
  }

  const existing = await prisma.returnRequest.findFirst({
    where: { orderId, userId, status: { in: ['pending', 'approved'] } },
  })
  if (existing) {
    throw new AppError('A return request already exists for this order', 409)
  }

  return prisma.returnRequest.create({
    data: {
      id: `ret-${crypto.randomUUID().slice(0, 8)}`,
      orderId,
      userId,
      reason,
      status: 'pending',
    },
  })
}

async function getReturnStatus(userId, orderId) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    select: { id: true },
  })
  if (!order) {
    throw new AppError('Order not found', 404)
  }

  const returnRequest = await prisma.returnRequest.findFirst({
    where: { orderId, userId },
    orderBy: { createdAt: 'desc' },
  })

  if (!returnRequest) {
    return { hasReturnRequest: false, message: 'No return request found for this order' }
  }

  return {
    hasReturnRequest: true,
    id: returnRequest.id,
    reason: returnRequest.reason,
    status: returnRequest.status,
    createdAt: returnRequest.createdAt,
  }
}

module.exports = { requestReturn, getReturnStatus }
