const prisma = require('../db/prisma')
const crypto = require('crypto')

async function _createNotification(client, { userId, type, title, message, orderId }) {
  return client.notification.create({
    data: {
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      userId,
      type,
      title,
      message,
      orderId,
    },
  })
}

async function sendOrderConfirmation(user, order) {
  return _createNotification(prisma, {
    userId: user.id,
    type: 'order_confirmation',
    title: 'Order Confirmed',
    message: `Your order #${order.id} has been placed successfully. Total: $${order.total.toFixed(2)}`,
    orderId: order.id,
  })
}

async function sendOrderConfirmationWithTx(tx, user, order) {
  return _createNotification(tx, {
    userId: user.id,
    type: 'order_confirmation',
    title: 'Order Confirmed',
    message: `Your order #${order.id} has been placed successfully. Total: $${order.total.toFixed(2)}`,
    orderId: order.id,
  })
}

async function sendOrderStatusUpdate(user, order) {
  return _createNotification(prisma, {
    userId: user.id,
    type: 'order_status_update',
    title: 'Order Status Updated',
    message: `Your order #${order.id} status has been updated to "${order.status}".`,
    orderId: order.id,
  })
}

module.exports = { sendOrderConfirmation, sendOrderConfirmationWithTx, sendOrderStatusUpdate }
