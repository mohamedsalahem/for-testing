const prisma = require('../../db/prisma')
const crypto = require('crypto')

const ADMIN_SELECT = {
  id: true, email: true, firstName: true, lastName: true, gender: true,
  role: true, isGuest: true, emailVerified: true, createdAt: true, updatedAt: true,
}

async function getUsers({ page = 1, limit = 20, search, status } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const where = { isGuest: false }
  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
    ]
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, select: ADMIN_SELECT, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.user.count({ where }),
  ])
  return { users, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function getUserById(id) {
  const user = await prisma.user.findUnique({ where: { id }, select: { ...ADMIN_SELECT, address: true } })
  if (!user) throw new Error('User not found')
  return user
}

async function updateUser(id, data) {
  return prisma.user.update({ where: { id }, data, select: ADMIN_SELECT })
}

async function deleteUser(id) {
  await prisma.user.update({ where: { id }, data: { isGuest: true } })
  return { message: 'User disabled' }
}

async function getCategories({ page = 1, limit = 50 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const [categories, total] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      skip,
      take: limit,
      include: { Parent: { select: { id: true, name: true, slug: true } }, _count: { select: { Product: true } } },
    }),
    prisma.category.count(),
  ])
  return { categories, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function getAllCategories() {
  return prisma.category.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { Product: true } } } })
}

async function getCategoryById(id) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: { Parent: { select: { id: true, name: true } }, Children: { select: { id: true, name: true, slug: true } }, _count: { select: { Product: true } } },
  })
  if (!category) throw new Error('Category not found')
  return category
}

async function createCategory(data) {
  const id = `cat-${crypto.randomUUID().slice(0, 8)}`
  return prisma.category.create({ data: { id, ...data } })
}

async function updateCategory(id, data) {
  return prisma.category.update({ where: { id }, data })
}

async function deleteCategory(id) {
  await prisma.product.updateMany({ where: { categoryId: id }, data: { categoryId: null } })
  await prisma.category.delete({ where: { id } })
  return { message: 'Category deleted' }
}

async function getBrands({ page = 1, limit = 50, search } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const where = {}
  if (search) where.name = { contains: search, mode: 'insensitive' }

  const [brands, total] = await Promise.all([
    prisma.brand.findMany({ where, skip, take: limit, orderBy: { name: 'asc' }, include: { _count: { select: { Product: true } } } }),
    prisma.brand.count({ where }),
  ])
  return { brands, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function getAllBrands() {
  return prisma.brand.findMany({ orderBy: { name: 'asc' } })
}

async function getBrandById(id) {
  const brand = await prisma.brand.findUnique({ where: { id }, include: { _count: { select: { Product: true } } } })
  if (!brand) throw new Error('Brand not found')
  return brand
}

async function createBrand(data) {
  const id = `brand-${crypto.randomUUID().slice(0, 8)}`
  return prisma.brand.create({ data: { id, ...data } })
}

async function updateBrand(id, data) {
  return prisma.brand.update({ where: { id }, data })
}

async function deleteBrand(id) {
  await prisma.product.updateMany({ where: { brandId: id }, data: { brandId: null } })
  await prisma.brand.delete({ where: { id } })
  return { message: 'Brand deleted' }
}

async function getReviews({ page = 1, limit = 20, search } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const where = {}
  if (search) where.comment = { contains: search, mode: 'insensitive' }

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      include: { User: { select: { id: true, email: true, firstName: true, lastName: true } }, Product: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.review.count({ where }),
  ])
  return { reviews, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function deleteReview(id) {
  await prisma.review.delete({ where: { id } })
  return { message: 'Review deleted' }
}

async function getGiftCards({ page = 1, limit = 20, search } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const where = {}
  if (search) where.code = { contains: search, mode: 'insensitive' }

  const [cards, total] = await Promise.all([
    prisma.giftCard.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.giftCard.count({ where }),
  ])
  return { giftCards: cards, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function createGiftCard(data) {
  const id = `gc-${crypto.randomUUID().slice(0, 8)}`
  return prisma.giftCard.create({ data: { id, code: data.code, balance: data.balance, expiresAt: data.expiresAt ? new Date(data.expiresAt) : null } })
}

async function updateGiftCard(id, data) {
  const patch = { ...data }
  if (patch.expiresAt !== undefined) patch.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null
  return prisma.giftCard.update({ where: { id }, data: patch })
}

async function deleteGiftCard(id) {
  await prisma.giftCard.delete({ where: { id } })
  return { message: 'Gift card deleted' }
}

async function getTrends({ page = 1, limit = 20 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const [trends, total] = await Promise.all([
    prisma.trend.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.trend.count(),
  ])
  return { trends, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function createTrend(data) {
  const id = `trend-${crypto.randomUUID().slice(0, 8)}`
  return prisma.trend.create({ data: { id, ...data } })
}

async function updateTrend(id, data) {
  return prisma.trend.update({ where: { id }, data })
}

async function deleteTrend(id) {
  await prisma.trend.delete({ where: { id } })
  return { message: 'Trend deleted' }
}

async function getBanners({ page = 1, limit = 20 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const [banners, total] = await Promise.all([
    prisma.banner.findMany({ skip, take: limit, orderBy: { sortOrder: 'asc' } }),
    prisma.banner.count(),
  ])
  return { banners, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function createBanner(data) {
  const id = `banner-${crypto.randomUUID().slice(0, 8)}`
  return prisma.banner.create({ data: { id, ...data } })
}

async function updateBanner(id, data) {
  return prisma.banner.update({ where: { id }, data })
}

async function deleteBanner(id) {
  await prisma.banner.delete({ where: { id } })
  return { message: 'Banner deleted' }
}

async function getInfluencers({ page = 1, limit = 20 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const [influencers, total] = await Promise.all([
    prisma.influencer.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.influencer.count(),
  ])
  return { influencers, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function createInfluencer(data) {
  const id = `inf-${crypto.randomUUID().slice(0, 8)}`
  return prisma.influencer.create({ data: { id, ...data } })
}

async function updateInfluencer(id, data) {
  return prisma.influencer.update({ where: { id }, data })
}

async function deleteInfluencer(id) {
  await prisma.influencer.delete({ where: { id } })
  return { message: 'Influencer deleted' }
}

async function getHomeBrands({ page = 1, limit = 50 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const [brands, total] = await Promise.all([
    prisma.homeBrand.findMany({ skip, take: limit, orderBy: { sortOrder: 'asc' } }),
    prisma.homeBrand.count(),
  ])
  return { homeBrands: brands, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function createHomeBrand(data) {
  const id = `hb-${crypto.randomUUID().slice(0, 8)}`
  return prisma.homeBrand.create({ data: { id, ...data } })
}

async function updateHomeBrand(id, data) {
  return prisma.homeBrand.update({ where: { id }, data })
}

async function deleteHomeBrand(id) {
  await prisma.homeBrand.delete({ where: { id } })
  return { message: 'Home brand deleted' }
}

async function getNewArrivalBanners() {
  return prisma.newArrivalBanner.findMany({ orderBy: { sortOrder: 'asc' } })
}

async function updateNewArrivalBanner(type, data) {
  return prisma.newArrivalBanner.update({ where: { type }, data })
}

async function getNewsletters({ page = 1, limit = 50 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const [subscribers, total] = await Promise.all([
    prisma.newsletter.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.newsletter.count(),
  ])
  return { newsletters: subscribers, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function deleteNewsletter(id) {
  await prisma.newsletter.delete({ where: { id } })
  return { message: 'Subscriber removed' }
}

async function getSponsors({ page = 1, limit = 20 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const [sponsors, total] = await Promise.all([
    prisma.sponsor.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.sponsor.count(),
  ])
  return { sponsors, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function deleteSponsor(id) {
  await prisma.sponsor.delete({ where: { id } })
  return { message: 'Sponsor entry deleted' }
}

async function getReturnRequests({ page = 1, limit = 20, status } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const where = {}
  if (status) where.status = status

  const [returns, total] = await Promise.all([
    prisma.returnRequest.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      include: { Order: { select: { id: true, total: true } }, User: { select: { id: true, email: true, firstName: true, lastName: true } } },
    }),
    prisma.returnRequest.count({ where }),
  ])
  return { returns, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function updateReturnStatus(id, status) {
  return prisma.returnRequest.update({ where: { id }, data: { status } })
}

async function getNotifications({ page = 1, limit = 50 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' }, include: { User: { select: { id: true, email: true } } } }),
    prisma.notification.count(),
  ])
  return { notifications, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function createNotification(data) {
  const id = `notif-${crypto.randomUUID().slice(0, 8)}`
  return prisma.notification.create({ data: { id, ...data } })
}

async function deleteNotification(id) {
  await prisma.notification.delete({ where: { id } })
  return { message: 'Notification deleted' }
}

async function getAuditLogs({ page = 1, limit = 50 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.auditLog.count(),
  ])
  return { logs, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function getDashboardStats() {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const [totalRevenue, totalOrders, totalUsers, totalProducts, lowStockCount, monthRevenue, monthOrders, ordersByStatus, recentOrders, recentUsers, topProductsData] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.order.count(),
    prisma.user.count({ where: { isGuest: false } }),
    prisma.product.count({ where: { isVisible: true, deletedAt: null } }),
    prisma.product.count({ where: { stock: { lte: 5 }, isVisible: true, deletedAt: null } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { createdAt: { gte: startOfMonth } } }),
    prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.order.groupBy({ by: ['status'], _count: true }),
    prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 10, include: { User: { select: { id: true, email: true, firstName: true, lastName: true } }, OrderItem: { take: 3, select: { productName: true, quantity: true } } } }),
    prisma.user.findMany({ where: { isGuest: false }, orderBy: { createdAt: 'desc' }, take: 10, select: { id: true, email: true, firstName: true, lastName: true, createdAt: true } }),
    prisma.orderItem.groupBy({ by: ['productId', 'productName'], _sum: { quantity: true, totalPrice: true }, orderBy: { _sum: { quantity: 'desc' } }, take: 10 }),
  ])

  const statusCounts = {}
  for (const g of ordersByStatus) statusCounts[g.status] = g._count

  return {
    revenue: { total: totalRevenue._sum.total || 0, thisMonth: monthRevenue._sum.total || 0 },
    orders: { total: totalOrders, thisMonth: monthOrders, byStatus: statusCounts },
    users: { total: totalUsers },
    products: { total: totalProducts, lowStock: lowStockCount },
    topProducts: topProductsData.map(p => ({ productId: p.productId, name: p.productName, sold: p._sum.quantity || 0, revenue: p._sum.totalPrice || 0 })),
    recentOrders: recentOrders.map(o => ({ id: o.id, total: o.total, status: o.status, user: o.User ? `${o.User.firstName || ''} ${o.User.lastName || ''}`.trim() || o.User.email : 'Guest', createdAt: o.createdAt })),
    recentUsers,
  }
}

module.exports = {
  getUsers, getUserById, updateUser, deleteUser,
  getCategories, getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory,
  getBrands, getAllBrands, getBrandById, createBrand, updateBrand, deleteBrand,
  getReviews, deleteReview,
  getGiftCards, createGiftCard, updateGiftCard, deleteGiftCard,
  getTrends, createTrend, updateTrend, deleteTrend,
  getBanners, createBanner, updateBanner, deleteBanner,
  getInfluencers, createInfluencer, updateInfluencer, deleteInfluencer,
  getHomeBrands, createHomeBrand, updateHomeBrand, deleteHomeBrand,
  getNewsletters, deleteNewsletter,
  getSponsors, deleteSponsor,
  getReturnRequests, updateReturnStatus,
  getNotifications, createNotification, deleteNotification,
  getNewArrivalBanners, updateNewArrivalBanner,
  getAuditLogs, getDashboardStats,
}
