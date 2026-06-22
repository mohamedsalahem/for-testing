const prisma = require('../db/prisma')
const crypto = require('crypto')
const notificationService = require('./notification.service')
const emailService = require('./email.service')
const { AppError } = require('../utils/AppError')
const { createModuleLogger } = require('../utils/logger')

const log = createModuleLogger('checkout')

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
    throw new AppError('Valid shipping address is required', 400)
  }
  if (!paymentMethod || typeof paymentMethod !== 'string') {
    throw new AppError('Payment method is required', 400)
  }

  const shipping = shippingOptions.find(s => s.id === shippingOption)
  if (!shipping) {
    throw new AppError('Invalid shipping option', 400)
  }

  if (idempotencyKey) {
    const existing = await prisma.idempotencyRecord.findUnique({
      where: { key: idempotencyKey },
    })
    if (existing) {
      return JSON.parse(existing.response)
    }
  }

  const orderResult = prisma.$transaction(async (tx) => {
    const [cartLock] = await tx.$queryRaw`
      SELECT id FROM Cart WHERE userId = ${userId} FOR UPDATE
    `

    if (!cartLock) {
      throw new AppError('Cart is empty', 400)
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
      throw new AppError('Cart already converted to order', 400, 'DUPLICATE_ORDER')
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
          throw new AppError('Product in cart is no longer available', 400)
        }
        const dbProduct = productMap.get(item.productId)
        if (!dbProduct || !dbProduct.isVisible) {
          throw new AppError(`"${item.productName}" is no longer available`, 400)
        }
        if (Math.abs(Number(dbProduct.price) - Number(item.unitPrice)) > 0.001) {
          throw new AppError(`Price changed for "${item.productName}". Please review your cart`, 400)
        }
        if (dbProduct.stock < item.quantity) {
          throw new AppError(`Insufficient stock for "${item.productName}". Available: ${dbProduct.stock}, requested: ${item.quantity}`, 400, 'OUT_OF_STOCK')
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
          throw new AppError(`Stock conflict for "${item.productName}". Please retry.`, 409, 'STOCK_CONFLICT')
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

    return { ...order }
  })

  orderResult.then((order) => {
    setTimeout(async () => {
      try {
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, firstName: true } })
        if (user && user.email) {
          await emailService.sendEmail({
            to: user.email,
            subject: `Order Confirmed #${order.id} - Family Spirit`,
            html: `<p>Hi ${user.firstName || 'there'},</p><p>Your order <strong>#${order.id}</strong> has been placed successfully!</p><p>Total: $${order.total.toFixed(2)}</p><p>Thank you for shopping with Family Spirit!</p>`,
          })
        }
      } catch (e) {
        log.error('[EMAIL] Failed to send order confirmation:', e.message)
      }
    }, 0)
  }).catch(e => log.error('[EMAIL] Failed to send order confirmation (async):', e.message))

  return orderResult
}

async function calculate(ident, { shippingOption, couponCode }) {
  const cart = await prisma.cart.findFirst({
    where: ident.userId ? { userId: ident.userId } : { guestId: ident.guestId },
    include: { CartItem: true },
  })

  if (!cart || cart.CartItem.length === 0) {
    throw new AppError('Cart is empty', 400)
  }

  const shipping = shippingOptions.find(s => s.id === shippingOption)
  if (!shipping) {
    throw new AppError('Invalid shipping option', 400)
  }

  const subtotal = cart.CartItem.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

  let discount = 0
  let coupon = null
  if (couponCode) {
    const couponService = require('./coupon.service')
    coupon = await couponService.validateCoupon(couponCode)
    discount = await couponService.applyDiscount(subtotal, coupon)
  }

  const shippingCost = subtotal >= 50 ? 0 : shipping.price
  const total = subtotal - discount + shippingCost

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    shipping: Math.round(shippingCost * 100) / 100,
    total: Math.round(total * 100) / 100,
    coupon: coupon ? { code: coupon.code, type: coupon.type, value: coupon.value } : null,
  }
}

module.exports = { getShippingOptions, createOrder, calculate }
