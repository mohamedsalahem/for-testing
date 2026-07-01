function orderItemToDTO(item) {
  return {
    id: item.id,
    productId: item.productId,
    productName: item.productName,
    productImage: item.productImage || null,
    brandName: item.brandName || null,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    totalPrice: item.totalPrice || item.unitPrice * item.quantity,
  }
}

function orderToDTO(order) {
  if (!order) return null
  return {
    id: order.id,
    userId: order.userId,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    discount: order.discount ?? null,
    giftCardApplied: order.giftCardApplied ?? null,
    giftCardRemainingBalance: order.giftCardRemainingBalance ?? null,
    status: order.status,
    shippingAddress: order.shippingAddress || null,
    paymentMethod: order.paymentMethod || null,
    OrderItem: order.OrderItem ? order.OrderItem.map(orderItemToDTO) : [],
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  }
}

function orderListToDTO(orders, pagination) {
  return {
    orders: orders.map(orderToDTO),
    pagination,
  }
}

module.exports = { orderToDTO, orderListToDTO }
