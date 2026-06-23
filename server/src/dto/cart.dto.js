function cartItemToDTO(item) {
  return {
    id: item.id,
    productId: item.productId,
    productName: item.productName,
    productImage: item.productImage || null,
    brandName: item.brandName || null,
    size: item.size || null,
    color: item.color || null,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
  }
}

function cartToDTO(cart) {
  if (!cart) return null
  return {
    id: cart.id,
    userId: cart.userId || null,
    guestId: cart.guestId || null,
    subtotal: cart.subtotal,
    shipping: cart.shipping,
    total: cart.total,
    couponCode: cart.couponCode || null,
    discount: cart.discount,
    CartItem: cart.CartItem ? cart.CartItem.map(cartItemToDTO) : [],
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt,
  }
}

module.exports = { cartToDTO, cartItemToDTO }
