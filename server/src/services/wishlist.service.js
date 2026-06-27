const prisma = require('../db/prisma')
const { AppError } = require('../utils/AppError')

function parseSizes(sizeStr) {
  if (!sizeStr) return []
  return sizeStr.split(',').map((s, i) => {
    const val = s.trim()
    if (!val) return null
    return { id: `size-${val}`, name: val, inStock: true, orderby: i }
  }).filter(Boolean)
}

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
      compareAtPrice: item.Product.compareAtPrice || null,
      color: item.Product.color || '',
      brandName: item.Product.Brand?.name || null,
      image: item.Product.ProductImage?.[0]?.url || null,
      sizes: parseSizes(item.Product.size),
    } : null,
  }))
}

async function addItem(userId, { productId }) {
  if (!productId || typeof productId !== 'string' || !productId.trim()) {
    throw new AppError('Invalid productId', 400, 'INVALID_PRODUCT')
  }

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })
  if (!product) {
    throw new AppError('Product not found', 404)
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
    throw new AppError('Wishlist item not found', 404)
  }

  await prisma.wishlistItem.delete({ where: { id: itemId } })
  return { message: 'Item removed from wishlist' }
}

async function removeItems(userId, itemIds) {
  if (!Array.isArray(itemIds) || itemIds.length === 0) {
    throw new AppError('itemIds must be a non-empty array', 400)
  }

  const items = await prisma.wishlistItem.findMany({
    where: { id: { in: itemIds }, userId },
  })

  if (items.length === 0) {
    throw new AppError('No wishlist items found', 404)
  }

  await prisma.wishlistItem.deleteMany({
    where: { id: { in: items.map(i => i.id) }, userId },
  })

  return { message: `${items.length} item(s) removed from wishlist` }
}

async function clearAll(userId) {
  const count = await prisma.wishlistItem.count({ where: { userId } })
  if (count === 0) return { message: 'Wishlist already empty' }

  await prisma.wishlistItem.deleteMany({ where: { userId } })
  return { message: 'Wishlist cleared' }
}

module.exports = { getWishlist, addItem, removeItem, removeItems, clearAll }
