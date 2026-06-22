const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockCoupon } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())

const prisma = require('../../../src/db/prisma')

beforeEach(() => {
  jest.clearAllMocks()
})

describe('coupon.service — validateCoupon', () => {
  const couponService = require('../../../src/services/coupon.service')

  test('validates active coupon', async () => {
    prisma.coupon.findUnique.mockResolvedValue(mockCoupon())

    const result = await couponService.validateCoupon('SAVE20')

    expect(result.code).toBe('SAVE20')
    expect(result.type).toBe('percentage')
    expect(result.value).toBe(20)
  })

  test('normalizes coupon code to uppercase on lookup', async () => {
    prisma.coupon.findUnique.mockResolvedValue(mockCoupon())

    await couponService.validateCoupon('  save20  ')

    expect(prisma.coupon.findUnique).toHaveBeenCalledWith({
      where: { code: 'SAVE20' },
    })
  })

  test('throws for nonexistent coupon', async () => {
    prisma.coupon.findUnique.mockResolvedValue(null)

    await expect(couponService.validateCoupon('INVALID')).rejects.toThrow('Invalid coupon code')
  })

  test('throws for inactive coupon', async () => {
    prisma.coupon.findUnique.mockResolvedValue(mockCoupon({ isActive: false }))

    await expect(couponService.validateCoupon('EXPIRED')).rejects.toThrow('Coupon is no longer active')
  })

  test('throws for expired coupon', async () => {
    prisma.coupon.findUnique.mockResolvedValue(mockCoupon({ expiresAt: new Date('2020-01-01') }))

    await expect(couponService.validateCoupon('EXPIRED')).rejects.toThrow('Coupon has expired')
  })

  test('throws when code is empty', async () => {
    await expect(couponService.validateCoupon('')).rejects.toThrow('Coupon code is required')
  })
})

describe('coupon.service — applyDiscount', () => {
  const couponService = require('../../../src/services/coupon.service')

  test('applies percentage discount', async () => {
    const coupon = mockCoupon({ type: 'percentage', value: 20 })
    const discount = await couponService.applyDiscount(100, coupon)
    expect(discount).toBe(20)
  })

  test('applies fixed discount', async () => {
    const coupon = mockCoupon({ type: 'fixed', value: 15 })
    const discount = await couponService.applyDiscount(100, coupon)
    expect(discount).toBe(15)
  })

  test('caps fixed discount to subtotal', async () => {
    const coupon = mockCoupon({ type: 'fixed', value: 50 })
    const discount = await couponService.applyDiscount(30, coupon)
    expect(discount).toBe(30)
  })

  test('returns 0 for unknown coupon type', async () => {
    const coupon = mockCoupon({ type: 'unknown', value: 20 })
    const discount = await couponService.applyDiscount(100, coupon)
    expect(discount).toBe(0)
  })
})
