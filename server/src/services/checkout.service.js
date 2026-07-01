const prisma = require('../db/prisma')
const crypto = require('crypto')
const notificationService = require('./notification.service')
const invoiceService = require('./invoice.service')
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

async function createOrder(userId, { shippingAddress, shippingAddressId, paymentMethod, shippingOption, couponCode, giftCardCode }, idempotencyKey) {
  if (!paymentMethod || typeof paymentMethod !== 'string') {
    throw new AppError('Payment method is required', 400)
  }

  if (!shippingAddress && shippingAddressId) {
    const addr = await prisma.address.findFirst({
      where: { id: shippingAddressId, userId },
    })
    if (!addr) {
      throw new AppError('Shipping address not found', 404)
    }
    shippingAddress = `${addr.fullName}, ${addr.street}, ${addr.city}${addr.postcode ? `, ${addr.postcode}` : ''}, ${addr.phone}`
  }

  if (!shippingAddress || typeof shippingAddress !== 'string' || shippingAddress.trim().length < 5) {
    throw new AppError('Valid shipping address is required', 400)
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
      select: { id: true, userId: true, subtotal: true, shipping: true, total: true, couponCode: true, discount: true, CartItem: { select: { id: true, cartId: true, productId: true, variantId: true, productName: true, productImage: true, brandName: true, quantity: true, unitPrice: true, size: true, color: true } } },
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
      const variantIds = [...new Set(cart.CartItem.filter(i => i.variantId).map(i => i.variantId))]
      let variantMap = new Map()
      if (variantIds.length > 0) {
        const variants = await tx.productVariant.findMany({
          where: { id: { in: variantIds } },
          select: { id: true, stock: true, price: true },
        })
        variantMap = new Map(variants.map(v => [v.id, v]))
      }
      for (const item of cart.CartItem) {
        if (!item.productId) {
          throw new AppError('Product in cart is no longer available', 400)
        }
        const dbProduct = productMap.get(item.productId)
        if (!dbProduct || !dbProduct.isVisible) {
          throw new AppError(`"${item.productName}" is no longer available`, 400)
        }
        if (item.variantId) {
          const dbVariant = variantMap.get(item.variantId)
          if (!dbVariant) {
            throw new AppError(`Variant for "${item.productName}" is no longer available`, 400)
          }
          if (Math.abs(Number(dbVariant.price ?? dbProduct.price) - Number(item.unitPrice)) > 0.001) {
            throw new AppError(`Price changed for "${item.productName}". Please review your cart`, 400)
          }
          if (dbVariant.stock < item.quantity) {
            throw new AppError(`Insufficient stock for "${item.productName}". Available: ${dbVariant.stock}, requested: ${item.quantity}`, 400, 'OUT_OF_STOCK')
          }
        } else {
          if (Math.abs(Number(dbProduct.price) - Number(item.unitPrice)) > 0.001) {
            throw new AppError(`Price changed for "${item.productName}". Please review your cart`, 400)
          }
          if (dbProduct.stock < item.quantity) {
            throw new AppError(`Insufficient stock for "${item.productName}". Available: ${dbProduct.stock}, requested: ${item.quantity}`, 400, 'OUT_OF_STOCK')
          }
        }
      }
    }

    const subtotal = cart.subtotal

    let discount = 0
    let appliedCoupon = null
    if (couponCode) {
      const couponService = require('./coupon.service')
      appliedCoupon = await couponService.validateCoupon(couponCode)
      discount = await couponService.applyDiscount(subtotal, appliedCoupon)
    }

    let totalBeforeGiftCard = subtotal - discount + shipping.price
    if (totalBeforeGiftCard < 0) totalBeforeGiftCard = 0

    let giftCardApplied = 0
    let giftCardRemainingBalance = 0
    if (giftCardCode) {
      const giftCardService = require('./giftcard.service')
      const card = await giftCardService.validateGiftCard(giftCardCode)
      giftCardApplied = Math.min(card.balance, totalBeforeGiftCard)
      giftCardRemainingBalance = card.balance - giftCardApplied
    }

    const total = totalBeforeGiftCard - giftCardApplied
    if (total < 0) total = 0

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
            variantId: item.variantId || null,
            productName: item.productName,
            productImage: item.productImage,
            brandName: item.brandName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.unitPrice * item.quantity,
          })),
        },
      },
      include: { OrderItem: { select: { id: true, productId: true, productName: true, productImage: true, brandName: true, quantity: true, unitPrice: true, totalPrice: true } } },
    })

    await Promise.all(cart.CartItem.map(async (item) => {
      if (item.variantId) {
        const result = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        })
        if (result.count === 0) {
          throw new AppError(`Stock conflict for variant of "${item.productName}". Please retry.`, 409, 'STOCK_CONFLICT')
        }
      } else if (item.productId) {
        const result = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        })
        if (result.count === 0) {
          throw new AppError(`Stock conflict for "${item.productName}". Please retry.`, 409, 'STOCK_CONFLICT')
        }
      }
    }))

    if (giftCardApplied > 0 && giftCardCode) {
      await tx.giftCard.update({
        where: { code: giftCardCode.trim() },
        data: {
          balance: giftCardRemainingBalance,
          isRedeemed: giftCardRemainingBalance <= 0,
        },
      })
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } })
    await tx.cart.update({
      where: { id: cart.id },
      data: { subtotal: 0, shipping: 0, total: 0, couponCode: null, discount: 0 },
    })

    const orderPayload = {
      ...order,
      discount: Math.round(discount * 100) / 100,
      giftCardApplied: Math.round(giftCardApplied * 100) / 100,
      giftCardRemainingBalance: Math.round(giftCardRemainingBalance * 100) / 100,
    }

    await tx.idempotencyRecord.create({
      data: {
        id: `idem-${effectiveKey}`,
        key: effectiveKey,
        userId,
        orderId: order.id,
        response: JSON.stringify(orderPayload),
      },
    })

    await notificationService.sendOrderConfirmationWithTx(tx, { id: userId }, order)

    return orderPayload
  })

  invoiceService.createInvoice(orderResult.id).catch((err) => {
    log.error('Failed to auto-create invoice for order ' + orderResult.id + ': ' + err.message)
  })

  return orderResult
}

async function calculate(ident, { shippingOption, couponCode, giftCardCode }) {
  const cart = await prisma.cart.findFirst({
    where: ident.userId ? { userId: ident.userId } : { guestId: ident.guestId },
    select: { id: true, subtotal: true, shipping: true, total: true, CartItem: { select: { id: true, productId: true, variantId: true, productName: true, quantity: true, unitPrice: true } } },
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
  const totalBeforeGiftCard = Math.max(0, subtotal - discount + shippingCost)

  let giftCard = null
  let giftCardApplied = 0
  let giftCardRemainingBalance = 0
  if (giftCardCode) {
    const giftCardService = require('./giftcard.service')
    const card = await giftCardService.validateGiftCard(giftCardCode)
    giftCardApplied = Math.min(card.balance, totalBeforeGiftCard)
    giftCardRemainingBalance = card.balance - giftCardApplied
    giftCard = { code: card.code, balance: card.balance, applied: giftCardApplied, remainingBalance: giftCardRemainingBalance }
  }

  const total = totalBeforeGiftCard - giftCardApplied

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    shipping: Math.round(shippingCost * 100) / 100,
    total: Math.round(total * 100) / 100,
    totalBeforeGiftCard: Math.round(totalBeforeGiftCard * 100) / 100,
    coupon: coupon ? { code: coupon.code, type: coupon.type, value: coupon.value } : null,
    giftCard,
  }
}

module.exports = { getShippingOptions, createOrder, calculate }
