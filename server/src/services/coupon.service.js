const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

async function listCoupons(page = 1, limit = 50) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const [coupons, total] = await Promise.all([
    prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.coupon.count(),
  ])
  return { coupons, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function createCoupon(data) {
  const existing = await prisma.coupon.findUnique({ where: { code: data.code.trim().toUpperCase() } })
  if (existing) {
    throw new AppError('Coupon code already exists', 409)
  }
  return prisma.coupon.create({
    data: {
      id: `coup-${crypto.randomUUID().slice(0, 8)}`,
      code: data.code.trim().toUpperCase(),
      type: data.type,
      value: data.value,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      isActive: data.isActive !== undefined ? data.isActive : true,
    },
  })
}

async function updateCoupon(id, data) {
  const existing = await prisma.coupon.findUnique({ where: { id } })
  if (!existing) {
    throw new AppError('Coupon not found', 404)
  }
  if (data.code && data.code.trim().toUpperCase() !== existing.code) {
    const duplicate = await prisma.coupon.findUnique({ where: { code: data.code.trim().toUpperCase() } })
    if (duplicate) {
      throw new AppError('Coupon code already exists', 409)
    }
  }
  return prisma.coupon.update({
    where: { id },
    data: {
      ...(data.code !== undefined && { code: data.code.trim().toUpperCase() }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.value !== undefined && { value: data.value }),
      ...(data.expiresAt !== undefined && { expiresAt: data.expiresAt ? new Date(data.expiresAt) : null }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  })
}

async function deleteCoupon(id) {
  const existing = await prisma.coupon.findUnique({ where: { id } })
  if (!existing) {
    throw new AppError('Coupon not found', 404)
  }
  await prisma.coupon.delete({ where: { id } })
  return { message: 'Coupon deleted' }
}

async function validateCoupon(code) {
  if (!code || typeof code !== 'string') {
    throw new AppError('Coupon code is required', 400)
  }

  const coupon = await prisma.coupon.findUnique({ where: { code: code.trim().toUpperCase() } })
  if (!coupon) {
    throw new AppError('Invalid coupon code', 404)
  }
  if (!coupon.isActive) {
    throw new AppError('Coupon is no longer active', 400)
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    throw new AppError('Coupon has expired', 400)
  }

  return coupon
}

async function applyDiscount(subtotal, coupon) {
  if (coupon.type === 'percentage') {
    return subtotal * (coupon.value / 100)
  }
  if (coupon.type === 'fixed') {
    return Math.min(coupon.value, subtotal)
  }
  return 0
}

module.exports = { listCoupons, createCoupon, updateCoupon, deleteCoupon, validateCoupon, applyDiscount }
