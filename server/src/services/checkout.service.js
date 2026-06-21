const prisma = require('../db/prisma')
const crypto = require('crypto')
const notificationService = require('./notification.service')

const shippingOptions = [
  { id: 'standard', name: 'Standard Delivery', price: 5.99, days: '5-7 business days' },
  { id: 'express', name: 'Express Delivery', price: 12.99, days: '2-3 business days' },
  { id: 'next-day', name: 'Next Day Delivery', price: 19.99, days: '1 business day' },
]

function generateFallbackKey(userId, cartId) {
  const bucket = Math.floor(Date.now() / (5 * 60 * 1000))
  const hash = crypto.createHash('sha256').update(`${userId}:${cartId}:${bucket}`).digest('hex').slice(0, 16)
  return `idk-${hash}`
}

async function getShippingOptions() {
  return shippingOptions
}

async function createOrder(userId, { shippingAddress, paymentMethod, shippingOption }, idempotencyKey) {
  if (!shippingAddress || typeof shippingAddress !== 'string' || shippingAddress.trim().length < 5) {
    throw Object.assign(new Error('Valid shipping address is required'), { status: 400 })
  }
  if (!paymentMethod || typeof paymentMethod !== 'string') {
    throw Object.assign(new Error('Payment method is required'), { status: 400 })
  }

  const shipping = shippingOptions.find(s => s.id === shippingOption)
  if (!shipping) {
    throw Object.assign(new Error('Invalid shipping option'), { status: 400 })
  }

  if (idempotencyKey) {
    const existing = await prisma.idempotencyRecord.findUnique({
      where: { key: idempotencyKey },
    })
    if (existing) {
      return JSON.parse(existing.response)
    }
  }

  return prisma.$transaction(async (tx) => {
    const [cartLock] = await tx.$queryRaw`
      SELECT id FROM Cart WHERE userId = ${userId} FOR UPDATE
    `

    if (!cartLock) {
      throw Object.assign(new Error('Cart is empty'), { status: 400 })
    }

    const effectiveKey = idempotencyKey || generateFallbackKey(userId, cartLock.id)

    const existing = await tx.idempotencyRecord.findUnique({
      where: { key: effectiveKey },
    })
    if (existing) {
      return JSON.parse(existing.response)
    }

    const cart = await tx.cart.findUnique({
      where: { id: cartLock.id },
      include: { CartItem: true },
    })

    if (!cart || cart.CartItem.length === 0 || cart.total === 0) {
      throw Object.assign(new Error('Cart already converted to order'), { code: 'DUPLICATE_ORDER', status: 400 })
    }

    const productIds = [...new Set(cart.CartItem.filter(i => i.productId).map(i => i.productId))]
    if (productIds.length > 0) {
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, price: true, isVisible: true, stock: true },
      })
      const productMap = new Map(products.map(p => [p.id, p]))
      for (const item of cart.CartItem) {
        if (!item.productId) {
          throw Object.assign(new Error('Product in cart is no longer available'), { status: 400 })
        }
        const dbProduct = productMap.get(item.productId)
        if (!dbProduct || !dbProduct.isVisible) {
          throw Object.assign(new Error(`"${item.productName}" is no longer available`), { status: 400 })
        }
        if (dbProduct.price !== item.unitPrice) {
          throw Object.assign(new Error(`Price changed for "${item.productName}". Please review your cart`), { status: 400 })
        }
        if (dbProduct.stock < item.quantity) {
          throw Object.assign(new Error(`Insufficient stock for "${item.productName}". Available: ${dbProduct.stock}, requested: ${item.quantity}`), { code: 'OUT_OF_STOCK', status: 400 })
        }
      }
    }

    const subtotal = cart.subtotal
    const total = subtotal + shipping.price

    const order = await tx.order.create({
      data: {
        id: `order-${Date.now()}-${crypto.randomUUID().slice(0, 4)}`,
        userId,
        subtotal,
        shipping: shipping.price,
        total,
        status: 'pending',
        shippingAddress: shippingAddress || null,
        paymentMethod: paymentMethod || null,
        OrderItem: {
          create: cart.CartItem.map(item => ({
            id: `oi-${Date.now()}-${item.id}`,
            productId: item.productId,
            productName: item.productName,
            productImage: item.productImage,
            brandName: item.brandName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.unitPrice * item.quantity,
          })),
        },
      },
      include: { OrderItem: true },
    })

    for (const item of cart.CartItem) {
      if (item.productId) {
        const result = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        })
        if (result.count === 0) {
          throw Object.assign(new Error(`Stock conflict for "${item.productName}". Please retry.`), { code: 'STOCK_CONFLICT', status: 409 })
        }
      }
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } })
    await tx.cart.update({
      where: { id: cart.id },
      data: { subtotal: 0, shipping: 0, total: 0, couponCode: null, discount: 0 },
    })

    await tx.idempotencyRecord.create({
      data: {
        id: `idem-${effectiveKey}`,
        key: effectiveKey,
        userId,
        orderId: order.id,
        response: JSON.stringify(order),
      },
    })

    await notificationService.sendOrderConfirmationWithTx(tx, { id: userId }, order)

    return order
  })
}

module.exports = { getShippingOptions, createOrder }
