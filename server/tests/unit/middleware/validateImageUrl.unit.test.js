const { validateImageUrls, isLocalImageUrl, imageUrlValidationMiddleware } = require('../../../src/middleware/validateImageUrl')

describe('validateImageUrl — isLocalImageUrl', () => {
  test('returns true for paths starting with /images/', () => {
    expect(isLocalImageUrl('/images/product.jpg')).toBe(true)
  })

  test('returns true for paths starting with /uploads/', () => {
    expect(isLocalImageUrl('/uploads/photo.png')).toBe(true)
  })

  test('returns false for external http URLs', () => {
    expect(isLocalImageUrl('http://evil.com/hack.jpg')).toBe(false)
  })

  test('returns false for external https URLs', () => {
    expect(isLocalImageUrl('https://evil.com/hack.jpg')).toBe(false)
  })

  test('returns true for null input', () => {
    expect(isLocalImageUrl(null)).toBe(true)
  })

  test('returns true for undefined input', () => {
    expect(isLocalImageUrl(undefined)).toBe(true)
  })

  test('returns true for non-string input', () => {
    expect(isLocalImageUrl(123)).toBe(true)
  })
})

describe('validateImageUrl — validateImageUrls', () => {
  test('returns no errors for local image URLs', () => {
    const obj = { image: '/images/product.jpg', logo: '/uploads/logo.png' }
    expect(validateImageUrls(obj)).toEqual([])
  })

  test('detects external URL in image field', () => {
    const obj = { image: 'http://evil.com/hack.jpg' }
    const errors = validateImageUrls(obj)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain('External URL rejected')
    expect(errors[0]).toContain('image')
  })

  test('detects external URL in nested object', () => {
    const obj = { product: { image: 'https://malicious.com/img.png' } }
    const errors = validateImageUrls(obj)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain('product.image')
  })

  test('detects external URL in imageUrl field', () => {
    const obj = { imageUrl: 'http://external.com/bg.png' }
    const errors = validateImageUrls(obj)
    expect(errors).toHaveLength(1)
  })

  test('detects external URL in logoUrl field', () => {
    const obj = { logoUrl: 'https://external.com/logo.png' }
    const errors = validateImageUrls(obj)
    expect(errors).toHaveLength(1)
  })

  test('detects external URL in heroImage field', () => {
    const obj = { heroImage: 'http://external.com/hero.jpg' }
    const errors = validateImageUrls(obj)
    expect(errors).toHaveLength(1)
  })

  test('ignores non-image fields', () => {
    const obj = { name: 'http://evil.com', description: 'https://bad.com' }
    expect(validateImageUrls(obj)).toEqual([])
  })

  test('ignores local paths in image fields', () => {
    const obj = { image: '/images/valid.jpg' }
    expect(validateImageUrls(obj)).toEqual([])
  })

  test('handles null object', () => {
    expect(validateImageUrls(null)).toEqual([])
  })

  test('handles empty object', () => {
    expect(validateImageUrls({})).toEqual([])
  })
})

describe('validateImageUrl — imageUrlValidationMiddleware', () => {
  test('calls next when no errors', () => {
    const req = { body: { name: 'test' } }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    imageUrlValidationMiddleware(req, res, next)

    expect(next).toHaveBeenCalled()
    expect(res.status).not.toHaveBeenCalled()
  })

  test('returns 400 when external URLs found', () => {
    const req = { body: { image: 'http://evil.com/hack.jpg' } }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    imageUrlValidationMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: 'External image URLs are not allowed',
      details: expect.any(Array),
    })
    expect(next).not.toHaveBeenCalled()
  })

  test('calls next when body is null', () => {
    const req = { body: null }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    imageUrlValidationMiddleware(req, res, next)

    expect(next).toHaveBeenCalled()
  })
})
