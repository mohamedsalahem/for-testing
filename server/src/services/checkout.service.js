const prisma = require('../db/prisma')
const crypto = require('crypto')

const shippingOptions = [
  { id: 'standard', name: 'Standard Delivery', price: 5.99, days: '5-7 business days' },
  { id: 'express', name: 'Express Delivery', price: 12.99, days: '2-3 business days' },
  { id: 'next-day', name: 'Next Day Delivery', price: 19.99, days: '1 business day' },
]

async function getShippingOptions() {
  return shippingOptions
}

async function createOrder(userId, { shippingAddress, paymentMethod, shippingOption }) {
  if (!shippingAddress || typeof shippingAddress !== 'string' || shippingAddress.trim().length < 5) {
    throw Object.assign(new Error('Valid shipping address is required'), { status: 400 })
  }
  if (!paymentMethod || typeof paymentMethod !== 'string') {
    throw Object.assign(new Error('Payment method is required'), { status: 400 })
  }

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { CartItem: true },
  })

  if (!cart || cart.CartItem.length === 0) {
    throw Object.assign(new Error('Cart is empty'), { status: 400 })
  }

  const shipping = shippingOptions.find(s => s.id === shippingOption)
  if (!shipping) {
    throw Object.assign(new Error('Invalid shipping option'), { status: 400 })
  }

  const productIds = [...new Set(cart.CartItem.filter(i => i.productId).map(i => i.productId))]
  if (productIds.length > 0) {
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, price: true, isVisible: true },
    })
    const productMap = new Map(products.map(p => [p.id, p]))
    for (const item of cart.CartItem) {
      if (!item.productId) {
        throw Object.assign(new Error(`Product in cart is no longer available`), { status: 400 })
      }
      const dbProduct = productMap.get(item.productId)
      if (!dbProduct || !dbProduct.isVisible) {
        throw Object.assign(new Error(`"${item.productName}" is no longer available`), { status: 400 })
      }
      if (dbProduct.price !== item.unitPrice) {
        throw Object.assign(new Error(`Price changed for "${item.productName}". Please review your cart`), { status: 400 })
      }
    }
  }

  const subtotal = cart.subtotal
  const total = subtotal + shipping.price

  const order = await prisma.order.create({
    data: {
      id: `order-${Date.now()}-${crypto.randomUUID().slice(0, 4)}`,
      userId,
      subtotal,
      shipping: shipping.price,
      total,
      status: 'confirmed',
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

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })
  await prisma.cart.update({
    where: { id: cart.id },
    data: { subtotal: 0, shipping: 0, total: 0, couponCode: null, discount: 0 },
  })

  return order
}

module.exports = { getShippingOptions, createOrder }
