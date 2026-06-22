const { validate, registerSchema, loginSchema, createReviewSchema, createCouponSchema, createPageSchema, createReturnRequestSchema } = require('../../../src/middleware/validate')

function mockReqRes(body) {
  const req = { body }
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
  const next = jest.fn()
  return { req, res, next }
}

describe('validate middleware', () => {
  test('passes valid register data', () => {
    const { req, res, next } = mockReqRes({ email: 'test@test.com', password: 'password123' })
    validate(registerSchema)(req, res, next)
    expect(next).toHaveBeenCalled()
    expect(res.status).not.toHaveBeenCalled()
  })

  test('rejects invalid email', () => {
    const { req, res, next } = mockReqRes({ email: 'invalid', password: 'password123' })
    validate(registerSchema)(req, res, next)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'VALIDATION_ERROR' })
    )
    expect(next).not.toHaveBeenCalled()
  })

  test('rejects short password', () => {
    const { req, res, next } = mockReqRes({ email: 'test@test.com', password: 'short' })
    validate(registerSchema)(req, res, next)
    expect(res.status).toHaveBeenCalledWith(400)
  })

  test('rejects empty body', () => {
    const { req, res, next } = mockReqRes({})
    validate(loginSchema)(req, res, next)
    expect(res.status).toHaveBeenCalledWith(400)
  })

  test('rejects missing required fields', () => {
    const { req, res, next } = mockReqRes({ email: 'test@test.com' })
    validate(loginSchema)(req, res, next)
    expect(res.status).toHaveBeenCalledWith(400)
  })
})

describe('registerSchema', () => {
  test('accepts optional firstName, lastName, gender', () => {
    const result = registerSchema.safeParse({
      email: 'test@test.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
      gender: 'male',
    })
    expect(result.success).toBe(true)
  })
})

describe('createReviewSchema', () => {
  test('accepts valid review', () => {
    const result = createReviewSchema.safeParse({ rating: 5, comment: 'Great!' })
    expect(result.success).toBe(true)
  })

  test('accepts review without comment', () => {
    const result = createReviewSchema.safeParse({ rating: 3 })
    expect(result.success).toBe(true)
  })

  test('rejects rating below 1', () => {
    const result = createReviewSchema.safeParse({ rating: 0 })
    expect(result.success).toBe(false)
  })

  test('rejects rating above 5', () => {
    const result = createReviewSchema.safeParse({ rating: 6 })
    expect(result.success).toBe(false)
  })
})

describe('createCouponSchema', () => {
  test('accepts valid coupon', () => {
    const result = createCouponSchema.safeParse({ code: 'SAVE20', type: 'percentage', value: 20 })
    expect(result.success).toBe(true)
  })

  test('rejects invalid type', () => {
    const result = createCouponSchema.safeParse({ code: 'BAD', type: 'invalid', value: 10 })
    expect(result.success).toBe(false)
  })

  test('rejects negative value', () => {
    const result = createCouponSchema.safeParse({ code: 'BAD', type: 'fixed', value: -5 })
    expect(result.success).toBe(false)
  })
})

describe('createPageSchema', () => {
  test('accepts valid page', () => {
    const result = createPageSchema.safeParse({ title: 'About', slug: 'about', content: '<p>Content</p>' })
    expect(result.success).toBe(true)
  })

  test('rejects missing title', () => {
    const result = createPageSchema.safeParse({ slug: 'about', content: '<p>Content</p>' })
    expect(result.success).toBe(false)
  })
})

describe('createReturnRequestSchema', () => {
  test('accepts valid reason', () => {
    const result = createReturnRequestSchema.safeParse({ reason: 'Item arrived damaged and broken' })
    expect(result.success).toBe(true)
  })

  test('rejects short reason', () => {
    const result = createReturnRequestSchema.safeParse({ reason: 'Bad' })
    expect(result.success).toBe(false)
  })
})
