const newService = require('../notification/services/notification.service')

async function _createNotification(client, { userId, type, title, message, orderId }) {
  return client.notification.create({
    data: {
      id: `notif-${require('crypto').randomUUID().slice(0, 8)}`,
      userId, type, title, message, orderId,
    },
  })
}

async function sendOrderConfirmation(user, order) {
  return newService.create({
    userId: user.id,
    type: 'ORDER',
    title: 'Order Confirmed',
    message: `Your order #${order.id.slice(-8)} has been placed successfully. Total: $${order.total.toFixed(2)}`,
    entityType: 'order',
    entityId: order.id,
    icon: 'shopping-cart',
    link: '/account/orders/' + order.id,
  })
}

async function sendOrderConfirmationWithTx(tx, user, order) {
  return newService.createWithTx(tx, {
    userId: user.id,
    type: 'ORDER',
    title: 'Order Confirmed',
    message: `Your order #${order.id.slice(-8)} has been placed successfully. Total: $${order.total.toFixed(2)}`,
    entityType: 'order',
    entityId: order.id,
    icon: 'shopping-cart',
    link: '/account/orders/' + order.id,
  })
}

async function sendOrderStatusUpdate(user, order) {
  return newService.create({
    userId: user.id,
    type: 'ORDER',
    title: 'Order Status Updated',
    message: `Your order #${order.id.slice(-8)} status has been updated to "${order.status}".`,
    entityType: 'order',
    entityId: order.id,
    icon: 'package',
    link: '/account/orders/' + order.id,
  })
}

module.exports = {
  _createNotification,
  sendOrderConfirmation,
  sendOrderConfirmationWithTx,
  sendOrderStatusUpdate,
  create: newService.create,
  createWithTx: newService.createWithTx,
  getNotifications: newService.getNotifications,
  getUnreadCount: newService.getUnreadCount,
  markAsRead: newService.markAsRead,
  markAllAsRead: newService.markAllAsRead,
  remove: newService.remove,
}
