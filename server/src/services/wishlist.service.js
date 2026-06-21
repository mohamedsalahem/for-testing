const prisma = require('../db/prisma')

async function getWishlist(userId) {
  const items = await prisma.wishlistItem.findMany({
    where: { userId },
    include: {
      Product: {
        include: {
          Brand: true,
          ProductImage: { take: 1, orderBy: { sortOrder: 'asc' } },
        },
      },
    },
  })

  return items.map(item => ({
    id: item.id,
    productId: item.productId,
    product: item.Product ? {
      id: item.Product.id,
      name: item.Product.name,
      slug: item.Product.slug,
      price: item.Product.price,
      brandName: item.Product.Brand?.name || null,
      image: item.Product.ProductImage?.[0]?.url || null,
    } : null,
  }))
}

async function addItem(userId, { productId }) {
  if (!productId || typeof productId !== 'string' || !productId.trim()) {
    throw Object.assign(new Error('Invalid productId'), { code: 'INVALID_PRODUCT', status: 400 })
  }

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })
  if (!product) {
    throw Object.assign(new Error('Product not found'), { status: 404 })
  }

  const existing = await prisma.wishlistItem.findFirst({
    where: { userId, productId },
  })

  if (existing) return existing

  return prisma.wishlistItem.create({
    data: {
      id: `wi-${userId}-${productId}`,
      userId,
      productId,
    },
  })
}

async function removeItem(userId, itemId) {
  const item = await prisma.wishlistItem.findFirst({
    where: { id: itemId, userId },
  })

  if (!item) {
    throw Object.assign(new Error('Wishlist item not found'), { status: 404 })
  }

  await prisma.wishlistItem.delete({ where: { id: itemId } })
  return { message: 'Item removed from wishlist' }
}

module.exports = { getWishlist, addItem, removeItem }
