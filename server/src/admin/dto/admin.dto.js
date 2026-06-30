function productToAdminDTO(product) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    isVisible: product.isVisible,
    gender: product.gender,
    isNew: product.isNew,
    isEco: product.isEco,
    stock: product.stock || 0,
    color: product.color,
    size: product.size,
    brandId: product.brandId,
    categoryId: product.categoryId,
    brand: product.Brand ? { id: product.Brand.id, name: product.Brand.name, slug: product.Brand.slug } : null,
    category: product.Category ? { id: product.Category.id, name: product.Category.name, slug: product.Category.slug } : null,
    images: (product.ProductImage || []).map(img => ({
      id: img.id,
      url: img.url,
      publicId: img.publicId || '',
      alt: img.alt,
      sortOrder: img.sortOrder,
    })),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  }
}

function userToAdminDTO(user) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    gender: user.gender,
    role: user.role,
    isGuest: user.isGuest,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function orderToAdminDTO(order) {
  return {
    id: order.id,
    userId: order.userId,
    user: order.User ? { id: order.User.id, email: order.User.email, firstName: order.User.firstName, lastName: order.User.lastName } : null,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    status: order.status,
    shippingAddress: order.shippingAddress,
    paymentMethod: order.paymentMethod,
    items: (order.OrderItem || []).map(item => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      brandName: item.brandName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
    })),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  }
}

module.exports = { productToAdminDTO, userToAdminDTO, orderToAdminDTO }
