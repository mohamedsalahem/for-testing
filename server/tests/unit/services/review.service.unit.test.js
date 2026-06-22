const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockReview, mockProduct } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid-val')
})

describe('review.service — getReviews', () => {
  const reviewService = require('../../../src/services/review.service')

  test('returns reviews for a product', async () => {
    const reviews = [mockReview(), mockReview({ id: 'rev-2', rating: 4 })]
    prisma.review.findMany.mockResolvedValue(reviews)

    const result = await reviewService.getReviews('prod-123')

    expect(result).toHaveLength(2)
    expect(prisma.review.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { productId: 'prod-123' },
      })
    )
  })

  test('returns empty array when no reviews', async () => {
    prisma.review.findMany.mockResolvedValue([])

    const result = await reviewService.getReviews('prod-123')

    expect(result).toEqual([])
  })
})

describe('review.service — createReview', () => {
  const reviewService = require('../../../src/services/review.service')

  test('creates review successfully', async () => {
    prisma.product.findUnique.mockResolvedValue(mockProduct())
    prisma.review.findUnique.mockResolvedValue(null)
    prisma.review.create.mockResolvedValue(mockReview())

    const result = await reviewService.createReview('user-123', 'prod-123', { rating: 5, comment: 'Great!' })

    expect(result.rating).toBe(5)
    expect(prisma.review.create).toHaveBeenCalled()
  })

  test('throws for product not found', async () => {
    prisma.product.findUnique.mockResolvedValue(null)

    await expect(reviewService.createReview('user-123', 'nonexistent', { rating: 5 }))
      .rejects.toThrow('Product not found')
  })

  test('throws for duplicate review', async () => {
    prisma.product.findUnique.mockResolvedValue(mockProduct())
    prisma.review.findUnique.mockResolvedValue(mockReview())

    await expect(reviewService.createReview('user-123', 'prod-123', { rating: 5 }))
      .rejects.toThrow('You have already reviewed this product')
  })

  test('throws for invalid rating', async () => {
    await expect(reviewService.createReview('user-123', 'prod-123', { rating: 6 }))
      .rejects.toThrow('Rating must be an integer between 1 and 5')
  })

  test('throws for rating below 1', async () => {
    await expect(reviewService.createReview('user-123', 'prod-123', { rating: 0 }))
      .rejects.toThrow('Rating must be an integer between 1 and 5')
  })
})

describe('review.service — updateReview', () => {
  const reviewService = require('../../../src/services/review.service')

  test('updates review rating and comment', async () => {
    prisma.review.findUnique.mockResolvedValue(mockReview())
    prisma.review.update.mockResolvedValue(mockReview({ rating: 4, comment: 'Updated' }))

    const result = await reviewService.updateReview('user-123', 'prod-123', { rating: 4, comment: 'Updated' })

    expect(result.rating).toBe(4)
    expect(prisma.review.update).toHaveBeenCalled()
  })

  test('throws when review not found', async () => {
    prisma.review.findUnique.mockResolvedValue(null)

    await expect(reviewService.updateReview('user-123', 'prod-123', { rating: 4 }))
      .rejects.toThrow('Review not found')
  })
})
