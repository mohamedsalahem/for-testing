function invoiceToDTO(invoice) {
  if (!invoice) return null
  const order = invoice.Order || {}
  const user = order.User || {}
  return {
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    orderId: invoice.orderId,
    userId: invoice.userId,
    subtotal: invoice.subtotal,
    shipping: invoice.shipping,
    discount: invoice.discount,
    tax: invoice.tax,
    total: invoice.total,
    currency: invoice.currency,
    status: invoice.status,
    createdAt: invoice.createdAt,
    updatedAt: invoice.updatedAt,
    order: order.id
      ? {
          id: order.id,
          total: order.total,
          status: order.status,
          paymentMethod: order.paymentMethod,
          shippingAddress: order.shippingAddress,
          createdAt: order.createdAt,
          user: user.id
            ? { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, address: user.address }
            : null,
          items: (order.OrderItem || []).map((item) => ({
            id: item.id,
            productName: item.productName,
            productImage: item.productImage,
            brandName: item.brandName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
            size: item.size,
            color: item.color,
          })),
        }
      : null,
  }
}

function invoiceListToDTO(invoices, pagination) {
  return {
    invoices: invoices.map(invoiceToDTO),
    pagination,
  }
}

module.exports = { invoiceToDTO, invoiceListToDTO }
