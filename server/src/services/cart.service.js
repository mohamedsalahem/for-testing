const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

function cartWhere(ident) {
  if (ident.userId) return { userId: ident.userId }
  if (ident.guestId) return { guestId: ident.guestId }
  throw new AppError('userId or guestId required', 400)
}

function cartCreateData(ident) {
  const id = `cart-${ident.userId || ident.guestId}`
  if (ident.userId) return { id, userId: ident.userId }
  return { id, guestId: ident.guestId }
}

const cartSelect = { id: true, userId: true, guestId: true, subtotal: true, shipping: true, total: true, couponCode: true, discount: true, CartItem: { select: { id: true, cartId: true, productId: true, variantId: true, productName: true, productImage: true, brandName: true, quantity: true, unitPrice: true, size: true, color: true } } }

async function getCart(ident) {
  const where = cartWhere(ident)
  let cart = await prisma.cart.findFirst({
    where,
    select: cartSelect,
  })

  if (!cart) {
    cart = await prisma.cart.create({
      data: cartCreateData(ident),
      select: cartSelect,
    })
  }

  return cart
}

async function addItem(ident, { productId, variantId, size, color, quantity }) {
  if (!productId || typeof productId !== 'string') {
    throw new AppError('productId is required', 400)
  }
  const qty = !quantity ? 1 : (Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : NaN)
  if (!Number.isFinite(qty)) {
    throw new AppError('quantity must be a positive integer', 400)
  }
  if (size !== undefined && size !== null && typeof size !== 'string') {
    throw new AppError('size must be a string', 400)
  }
  if (color !== undefined && color !== null && typeof color !== 'string') {
    throw new AppError('color must be a string', 400)
  }

  const cart = await getCart(ident)
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, name: true, slug: true, price: true, stock: true, Brand: { select: { name: true } }, ProductImage: { take: 1, orderBy: { sortOrder: 'asc' }, select: { url: true } } },
  })

  if (!product) {
    throw new AppError('Product not found', 404)
  }

  let unitPrice = product.price
  let stockToCheck = product.stock

  if (variantId) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      select: { price: true, stock: true },
    })
    if (!variant) {
      throw new AppError('Variant not found', 404)
    }
    unitPrice = variant.price ?? product.price
    stockToCheck = variant.stock
  }

  const existingItem = cart.CartItem.find(
    item => item.productId === productId && item.variantId === variantId
  )

  const totalQty = existingItem ? existingItem.quantity + qty : qty
  if (stockToCheck != null && stockToCheck < totalQty) {
    throw new AppError(
      `Insufficient stock for "${product.name}". Available: ${stockToCheck}, requested: ${totalQty}`,
      400,
      'STOCK_CONFLICT'
    )
  }

  if (existingItem) {
    return prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: totalQty },
    })
  }

  const item = await prisma.cartItem.create({
    data: {
      id: `ci-${cart.id}-${productId}-${Date.now()}`,
      cartId: cart.id,
      productId,
      variantId: variantId || null,
      productName: product.name,
      productImage: product.ProductImage?.[0]?.url || null,
      brandName: product.Brand?.name || null,
      size: size || null,
      color: color || null,
      quantity: qty,
      unitPrice,
    },
  })

  await recalcCart(cart.id)
  return item
}

async function updateItem(ident, itemId, { quantity }) {
  if (quantity === undefined || !Number.isFinite(quantity) || quantity < 1) {
    throw new AppError('quantity must be a positive integer', 400)
  }

  const cart = await getCart(ident)
  const item = cart.CartItem.find(i => i.id === itemId)
  if (!item) {
    throw new AppError('Cart item not found', 404)
  }

  let stockToCheck
  if (item.variantId) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: item.variantId },
      select: { stock: true },
    })
    stockToCheck = variant?.stock
  } else {
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
      select: { stock: true },
    })
    stockToCheck = product?.stock
  }

  if (stockToCheck != null && stockToCheck < Math.floor(quantity)) {
    throw new AppError(
      `Insufficient stock. Available: ${stockToCheck}, requested: ${Math.floor(quantity)}`,
      400,
      'STOCK_CONFLICT'
    )
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: Math.floor(quantity) },
  })

  await recalcCart(cart.id)
  return prisma.cartItem.findUnique({ where: { id: itemId } })
}

async function removeItem(ident, itemId) {
  const cart = await getCart(ident)
  const item = cart.CartItem.find(i => i.id === itemId)
  if (!item) {
    throw new AppError('Cart item not found', 404)
  }

  await prisma.cartItem.delete({ where: { id: itemId } })
  await recalcCart(cart.id)
  return { message: 'Item removed' }
}

async function mergeGuestCart(userId, guestId) {
  const guestCart = await prisma.cart.findFirst({
    where: { guestId },
    include: { CartItem: true },
  })

  if (!guestCart || guestCart.CartItem.length === 0) return

  const userCart = await getCart({ userId })

  await prisma.$transaction(async (tx) => {
    const updates = []
    const creates = []
    for (const guestItem of guestCart.CartItem) {
      const existing = userCart.CartItem.find(
        item => item.productId === guestItem.productId &&
                item.variantId === guestItem.variantId
      )

      if (existing) {
        updates.push(
          tx.cartItem.update({
            where: { id: existing.id },
            data: { quantity: existing.quantity + guestItem.quantity },
          })
        )
      } else {
        creates.push(
          tx.cartItem.create({
            data: {
              id: `ci-${userCart.id}-${guestItem.productId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              cartId: userCart.id,
              productId: guestItem.productId,
              variantId: guestItem.variantId || null,
              productName: guestItem.productName,
              productImage: guestItem.productImage,
              brandName: guestItem.brandName,
              size: guestItem.size,
              color: guestItem.color,
              quantity: guestItem.quantity,
              unitPrice: guestItem.unitPrice,
            },
          })
        )
      }
    }
    await Promise.all([...updates, ...creates])

    await tx.cartItem.deleteMany({ where: { cartId: guestCart.id } })
    await tx.cart.delete({ where: { id: guestCart.id } })

    const items = await tx.cartItem.findMany({ where: { cartId: userCart.id } })
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    const shipping = subtotal >= 50 ? 0 : 5.99
    const total = subtotal + shipping

    await tx.cart.update({
      where: { id: userCart.id },
      data: { subtotal, shipping, total },
    })
  })
}

async function recalcCart(cartId) {
  const items = await prisma.cartItem.findMany({ where: { cartId }, select: { unitPrice: true, quantity: true } })
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const shipping = subtotal >= 50 ? 0 : 5.99
  const total = subtotal + shipping

  await prisma.cart.update({
    where: { id: cartId },
    data: { subtotal, shipping, total },
  })
}

async function removeItems(ident, itemIds) {
  if (!Array.isArray(itemIds) || itemIds.length === 0) {
    throw new AppError('itemIds must be a non-empty array', 400)
  }

  const cart = await getCart(ident)
  const existingIds = cart.CartItem.filter(i => itemIds.includes(i.id)).map(i => i.id)

  if (existingIds.length === 0) {
    throw new AppError('No cart items found', 404)
  }

  await prisma.cartItem.deleteMany({
    where: { id: { in: existingIds }, cartId: cart.id },
  })

  await recalcCart(cart.id)
  return { message: `${existingIds.length} item(s) removed from cart` }
}

async function clearAll(ident) {
  const cart = await getCart(ident)

  if (cart.CartItem.length === 0) return { message: 'Cart already empty' }

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })
  await recalcCart(cart.id)
  return { message: 'Cart cleared' }
}

module.exports = { getCart, addItem, updateItem, removeItem, removeItems, clearAll, mergeGuestCart }
