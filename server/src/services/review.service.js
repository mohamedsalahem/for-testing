const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

async function getReviews(productId) {
  return prisma.review.findMany({
    where: { productId },
    include: { User: { select: { id: true, firstName: true, lastName: true } } },
    orderBy: { createdAt: 'desc' },
  })
}

async function updateReview(userId, productId, { rating, comment }) {
  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId } },
  })
  if (!existing) {
    throw new AppError('Review not found', 404)
  }

  return prisma.review.update({
    where: { id: existing.id },
    data: {
      ...(rating !== undefined && { rating }),
      ...(comment !== undefined && { comment }),
    },
    include: { User: { select: { id: true, firstName: true, lastName: true } } },
  })
}

async function createReview(userId, productId, { rating, comment }) {
  if (!rating || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError('Rating must be an integer between 1 and 5', 400)
  }

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })
  if (!product) {
    throw new AppError('Product not found', 404)
  }

  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId } },
  })
  if (existing) {
    throw new AppError('You have already reviewed this product', 409)
  }

  return prisma.review.create({
    data: {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      userId,
      productId,
      rating,
      comment: comment || null,
    },
    include: { User: { select: { id: true, firstName: true, lastName: true } } },
  })
}

async function deleteReview(userId, productId) {
  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId } },
  })
  if (!existing) {
    throw new AppError('Review not found', 404)
  }

  await prisma.review.delete({ where: { id: existing.id } })
  return { message: 'Review deleted' }
}

module.exports = { getReviews, createReview, updateReview, deleteReview }
