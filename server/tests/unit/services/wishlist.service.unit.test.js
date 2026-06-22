const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockProduct, mockWishlistItem } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())

const prisma = require('../../../src/db/prisma')

beforeEach(() => {
  jest.clearAllMocks()
})

describe('wishlist.service — getWishlist', () => {
  const wishlistService = require('../../../src/services/wishlist.service')

  test('returns wishlist items with mapped product', async () => {
    prisma.wishlistItem.findMany.mockResolvedValue([mockWishlistItem()])

    const result = await wishlistService.getWishlist('user-123')

    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('wi-user-123-prod-123')
    expect(result[0].product.name).toBe('Test Product')
    expect(result[0].product.price).toBe(29.99)
  })

  test('handles product being null', async () => {
    prisma.wishlistItem.findMany.mockResolvedValue([mockWishlistItem({ Product: null })])

    const result = await wishlistService.getWishlist('user-123')

    expect(result[0].product).toBeNull()
  })

  test('returns empty array for empty wishlist', async () => {
    prisma.wishlistItem.findMany.mockResolvedValue([])

    const result = await wishlistService.getWishlist('user-empty')

    expect(result).toEqual([])
  })

  test('includes Brand and ProductImage in query', async () => {
    prisma.wishlistItem.findMany.mockResolvedValue([])

    await wishlistService.getWishlist('user-123')

    expect(prisma.wishlistItem.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-123' },
      include: {
        Product: {
          include: {
            Brand: true,
            ProductImage: { take: 1, orderBy: { sortOrder: 'asc' } },
          },
        },
      },
    })
  })
})

describe('wishlist.service — addItem', () => {
  const wishlistService = require('../../../src/services/wishlist.service')

  test('adds item to wishlist successfully', async () => {
    prisma.product.findUnique.mockResolvedValue({ id: 'prod-123' })
    prisma.wishlistItem.findFirst.mockResolvedValue(null)
    prisma.wishlistItem.create.mockResolvedValue(mockWishlistItem())

    const result = await wishlistService.addItem('user-123', { productId: 'prod-123' })

    expect(result.id).toBe('wi-user-123-prod-123')
    expect(prisma.wishlistItem.create).toHaveBeenCalled()
  })

  test('returns existing item when already in wishlist', async () => {
    prisma.product.findUnique.mockResolvedValue({ id: 'prod-123' })
    prisma.wishlistItem.findFirst.mockResolvedValue(mockWishlistItem())

    const result = await wishlistService.addItem('user-123', { productId: 'prod-123' })

    expect(result.id).toBe('wi-user-123-prod-123')
    expect(prisma.wishlistItem.create).not.toHaveBeenCalled()
  })

  test('throws when product not found', async () => {
    prisma.product.findUnique.mockResolvedValue(null)

    await expect(wishlistService.addItem('user-123', { productId: 'nonexistent' }))
      .rejects.toThrow('Product not found')
  })

  test('throws when productId is empty', async () => {
    await expect(wishlistService.addItem('user-123', { productId: '' }))
      .rejects.toThrow('Invalid productId')
  })

  test('throws when productId is missing', async () => {
    await expect(wishlistService.addItem('user-123', {}))
      .rejects.toThrow('Invalid productId')
  })

  test('throws when productId is not a string', async () => {
    await expect(wishlistService.addItem('user-123', { productId: 123 }))
      .rejects.toThrow('Invalid productId')
  })
})

describe('wishlist.service — removeItem', () => {
  const wishlistService = require('../../../src/services/wishlist.service')

  test('removes item from wishlist successfully', async () => {
    prisma.wishlistItem.findFirst.mockResolvedValue(mockWishlistItem())

    const result = await wishlistService.removeItem('user-123', 'wi-user-123-prod-123')

    expect(result.message).toBe('Item removed from wishlist')
    expect(prisma.wishlistItem.delete).toHaveBeenCalledWith({ where: { id: 'wi-user-123-prod-123' } })
  })

  test('throws when item not found', async () => {
    prisma.wishlistItem.findFirst.mockResolvedValue(null)

    await expect(wishlistService.removeItem('user-123', 'nonexistent'))
      .rejects.toThrow('Wishlist item not found')
  })

  test('verifies item ownership before deletion', async () => {
    prisma.wishlistItem.findFirst.mockResolvedValue(null)

    await wishlistService.removeItem('user-123', 'wi-other-user-item').catch(() => {})

    expect(prisma.wishlistItem.findFirst).toHaveBeenCalledWith({
      where: { id: 'wi-other-user-item', userId: 'user-123' },
    })
  })
})
