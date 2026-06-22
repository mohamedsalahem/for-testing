const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockCart, mockCartItem, mockProduct, mockOrder } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')
jest.mock('../../../src/services/email.service', () => ({ sendEmail: jest.fn().mockResolvedValue({}) }))

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid-val')
  crypto.createHash.mockReturnValue({
    update: jest.fn().mockReturnThis(),
    digest: jest.fn().mockReturnValue('deadbeef12345678'),
  })
})

describe('checkout.service — getShippingOptions', () => {
  const checkoutService = require('../../../src/services/checkout.service')

  test('returns shipping options', async () => {
    const options = await checkoutService.getShippingOptions()
    expect(options).toHaveLength(3)
    expect(options[0]).toHaveProperty('id', 'standard')
    expect(options[1]).toHaveProperty('id', 'express')
    expect(options[2]).toHaveProperty('id', 'next-day')
  })
})

describe('checkout.service — calculate', () => {
  const checkoutService = require('../../../src/services/checkout.service')

  test('calculates with standard shipping and no coupon', async () => {
    const cart = mockCart({ CartItem: [mockCartItem({ quantity: 1, unitPrice: 29.99 })] })
    prisma.cart.findFirst.mockResolvedValue(cart)

    const result = await checkoutService.calculate({ userId: 'user-123' }, { shippingOption: 'standard' })

    expect(result).toHaveProperty('subtotal')
    expect(result).toHaveProperty('shipping')
    expect(result).toHaveProperty('total')
    expect(result.coupon).toBeNull()
  })

  test('applies free shipping when subtotal >= 50', async () => {
    const cart = mockCart({ CartItem: [mockCartItem({ quantity: 2, unitPrice: 29.99 })] })
    prisma.cart.findFirst.mockResolvedValue(cart)

    const result = await checkoutService.calculate({ userId: 'user-123' }, { shippingOption: 'standard' })

    expect(result.shipping).toBe(0)
    expect(result.subtotal).toBe(59.98)
  })

  test('applies coupon discount when couponCode provided', async () => {
    const cart = mockCart({ CartItem: [mockCartItem({ quantity: 1, unitPrice: 100 })] })
    prisma.cart.findFirst.mockResolvedValue(cart)

    const couponService = require('../../../src/services/coupon.service')
    jest.spyOn(couponService, 'validateCoupon').mockResolvedValue({ code: 'SAVE20', type: 'percentage', value: 20 })
    jest.spyOn(couponService, 'applyDiscount').mockResolvedValue(20)

    const result = await checkoutService.calculate({ userId: 'user-123' }, { shippingOption: 'standard', couponCode: 'SAVE20' })

    expect(result.discount).toBe(20)
    expect(result.coupon.code).toBe('SAVE20')
  })

  test('throws when cart is empty', async () => {
    prisma.cart.findFirst.mockResolvedValue(null)

    await expect(checkoutService.calculate({ userId: 'user-123' }, { shippingOption: 'standard' }))
      .rejects.toThrow('Cart is empty')
  })

  test('throws for invalid shipping option', async () => {
    prisma.cart.findFirst.mockResolvedValue(mockCart())

    await expect(checkoutService.calculate({ userId: 'user-123' }, { shippingOption: 'invalid' }))
      .rejects.toThrow('Invalid shipping option')
  })
})

describe('checkout.service — createOrder', () => {
  const checkoutService = require('../../../src/services/checkout.service')

  const validBody = {
    shippingAddress: '123 Test Street, City, Country',
    paymentMethod: 'card',
    shippingOption: 'standard',
  }

  function setupTransaction(cartOverrides = {}) {
    prisma.idempotencyRecord.findUnique.mockResolvedValue(null)
    prisma.$transaction.mockImplementation((cb) => {
      const tx = {
        $queryRaw: jest.fn().mockResolvedValue([{ id: 'cart-lock-123' }]),
        idempotencyRecord: {
          findUnique: jest.fn().mockResolvedValue(null),
          create: jest.fn(),
        },
        cart: {
          findUnique: jest.fn().mockResolvedValue(mockCart(cartOverrides)),
          update: jest.fn(),
        },
        product: {
          findMany: jest.fn().mockResolvedValue([mockProduct({ id: 'prod-123', stock: 50 })]),
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        },
        cartItem: { deleteMany: jest.fn() },
        order: { create: jest.fn().mockResolvedValue(mockOrder()) },
        notification: { create: jest.fn() },
      }
      return Promise.resolve(cb(tx))
    })
  }

  test('creates order successfully', async () => {
    setupTransaction()
    const order = await checkoutService.createOrder('user-123', validBody)
    expect(order).toHaveProperty('id')
  })

  test('throws for short shipping address', async () => {
    await expect(checkoutService.createOrder('user-123', { ...validBody, shippingAddress: 'AB' }))
      .rejects.toThrow('Valid shipping address is required')
  })

  test('throws for missing payment method', async () => {
    await expect(checkoutService.createOrder('user-123', { ...validBody, paymentMethod: '' }))
      .rejects.toThrow('Payment method is required')
  })

  test('throws for invalid shipping option', async () => {
    await expect(checkoutService.createOrder('user-123', { ...validBody, shippingOption: 'rocket' }))
      .rejects.toThrow('Invalid shipping option')
  })

  test('handles idempotency key — returns existing order', async () => {
    const existingOrder = mockOrder()
    prisma.idempotencyRecord.findUnique.mockResolvedValue({
      key: 'idem-key',
      response: JSON.stringify(existingOrder),
    })

    const result = await checkoutService.createOrder('user-123', validBody, 'idem-key')

    expect(result.id).toBe(existingOrder.id)
    expect(prisma.$transaction).not.toHaveBeenCalled()
  })

  test('handles price change detection', async () => {
    const cartItem = mockCartItem({ unitPrice: 10.00 })
    const product = mockProduct({ id: 'prod-123', price: 15.00 })

    prisma.idempotencyRecord.findUnique.mockResolvedValue(null)
    prisma.$transaction.mockImplementation((cb) => {
      const tx = {
        $queryRaw: jest.fn().mockResolvedValue([{ id: 'cart-lock' }]),
        idempotencyRecord: { findUnique: jest.fn().mockResolvedValue(null), create: jest.fn() },
        cart: { findUnique: jest.fn().mockResolvedValue(mockCart({ CartItem: [cartItem] })) },
        product: { findMany: jest.fn().mockResolvedValue([product]) },
      }
      return Promise.resolve(cb(tx))
    })

    await expect(checkoutService.createOrder('user-123', validBody))
      .rejects.toThrow('Price changed')
  })

  test('handles insufficient stock', async () => {
    const cartItem = mockCartItem({ quantity: 100 })
    prisma.idempotencyRecord.findUnique.mockResolvedValue(null)
    prisma.$transaction.mockImplementation((cb) => {
      const tx = {
        $queryRaw: jest.fn().mockResolvedValue([{ id: 'cart-lock' }]),
        idempotencyRecord: { findUnique: jest.fn().mockResolvedValue(null), create: jest.fn() },
        cart: { findUnique: jest.fn().mockResolvedValue(mockCart({ CartItem: [cartItem] })), update: jest.fn() },
        product: { findMany: jest.fn().mockResolvedValue([mockProduct({ id: 'prod-123', stock: 200 })]), updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
        cartItem: { deleteMany: jest.fn() },
        order: { create: jest.fn().mockResolvedValue(mockOrder()) },
        notification: { create: jest.fn() },
      }
      return Promise.resolve(cb(tx))
    })

    await expect(checkoutService.createOrder('user-123', validBody))
      .rejects.toThrow('Stock conflict')
  })
})
