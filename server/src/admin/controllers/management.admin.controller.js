const prisma = require('../../db/prisma')
const crypto = require('crypto')
const adminService = require('../services/admin.service')
const auditService = require('../../services/audit.service')

async function listReviews(req, res) {
  try {
    const result = await adminService.getReviews(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing reviews: ' + err.message)
    res.status(500).json({ error: 'Failed to load reviews' })
  }
}

async function deleteReview(req, res) {
  try {
    const result = await adminService.deleteReview(req.params.id)
    auditService.log(req.admin?.id, 'DELETE', 'Review', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Review not found' })
    req.log.error('Error deleting review: ' + err.message)
    res.status(500).json({ error: 'Failed to delete review' })
  }
}

async function listCoupons(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit) || 20))
    const skip = (page - 1) * limit
    const [coupons, total] = await Promise.all([
      prisma.coupon.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.coupon.count(),
    ])
    res.json({ coupons, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } })
  } catch (err) {
    req.log.error('Error listing coupons: ' + err.message)
    res.status(500).json({ error: 'Failed to load coupons' })
  }
}

async function createCoupon(req, res) {
  try {
    const id = `coup-${crypto.randomUUID().slice(0, 8)}`
    const coupon = await prisma.coupon.create({
      data: { id, code: req.body.code, type: req.body.type, value: req.body.value, isActive: req.body.isActive !== false, expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : null },
    })
    auditService.log(req.admin?.id, 'CREATE', 'Coupon', coupon.id, { code: coupon.code }, req.ip).catch(() => {})
    res.status(201).json(coupon)
  } catch (err) {
    req.log.error('Error creating coupon: ' + err.message)
    res.status(500).json({ error: 'Failed to create coupon' })
  }
}

async function updateCoupon(req, res) {
  try {
    const data = { ...req.body }
    if (data.expiresAt !== undefined) data.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null
    const coupon = await prisma.coupon.update({ where: { id: req.params.id }, data })
    auditService.log(req.admin?.id, 'UPDATE', 'Coupon', coupon.id, { code: coupon.code }, req.ip).catch(() => {})
    res.json(coupon)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Coupon not found' })
    req.log.error('Error updating coupon: ' + err.message)
    res.status(500).json({ error: 'Failed to update coupon' })
  }
}

async function deleteCoupon(req, res) {
  try {
    await prisma.coupon.delete({ where: { id: req.params.id } })
    auditService.log(req.admin?.id, 'DELETE', 'Coupon', req.params.id, null, req.ip).catch(() => {})
    res.json({ message: 'Coupon deleted' })
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Coupon not found' })
    req.log.error('Error deleting coupon: ' + err.message)
    res.status(500).json({ error: 'Failed to delete coupon' })
  }
}

async function listPages(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit) || 20))
    const skip = (page - 1) * limit
    const [pages, total] = await Promise.all([
      prisma.page.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.page.count(),
    ])
    res.json({ pages, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } })
  } catch (err) {
    req.log.error('Error listing pages: ' + err.message)
    res.status(500).json({ error: 'Failed to load pages' })
  }
}

async function createPage(req, res) {
  try {
    const id = `page-${crypto.randomUUID().slice(0, 8)}`
    const page = await prisma.page.create({ data: { id, title: req.body.title, slug: req.body.slug, content: req.body.content, isPublished: req.body.isPublished !== false } })
    auditService.log(req.admin?.id, 'CREATE', 'Page', page.id, { title: page.title }, req.ip).catch(() => {})
    res.status(201).json(page)
  } catch (err) {
    req.log.error('Error creating page: ' + err.message)
    res.status(500).json({ error: 'Failed to create page' })
  }
}

async function updatePage(req, res) {
  try {
    const page = await prisma.page.update({ where: { id: req.params.id }, data: req.body })
    auditService.log(req.admin?.id, 'UPDATE', 'Page', page.id, { title: page.title }, req.ip).catch(() => {})
    res.json(page)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Page not found' })
    req.log.error('Error updating page: ' + err.message)
    res.status(500).json({ error: 'Failed to update page' })
  }
}

async function deletePage(req, res) {
  try {
    await prisma.page.delete({ where: { id: req.params.id } })
    auditService.log(req.admin?.id, 'DELETE', 'Page', req.params.id, null, req.ip).catch(() => {})
    res.json({ message: 'Page deleted' })
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Page not found' })
    req.log.error('Error deleting page: ' + err.message)
    res.status(500).json({ error: 'Failed to delete page' })
  }
}

async function listGiftCards(req, res) {
  try {
    const result = await adminService.getGiftCards(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing gift cards: ' + err.message)
    res.status(500).json({ error: 'Failed to load gift cards' })
  }
}

async function createGiftCard(req, res) {
  try {
    const card = await adminService.createGiftCard(req.body)
    auditService.log(req.admin?.id, 'CREATE', 'GiftCard', card.id, { code: card.code }, req.ip).catch(() => {})
    res.status(201).json(card)
  } catch (err) {
    req.log.error('Error creating gift card: ' + err.message)
    res.status(500).json({ error: 'Failed to create gift card' })
  }
}

async function updateGiftCard(req, res) {
  try {
    const card = await adminService.updateGiftCard(req.params.id, req.body)
    auditService.log(req.admin?.id, 'UPDATE', 'GiftCard', card.id, { code: card.code }, req.ip).catch(() => {})
    res.json(card)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Gift card not found' })
    req.log.error('Error updating gift card: ' + err.message)
    res.status(500).json({ error: 'Failed to update gift card' })
  }
}

async function deleteGiftCard(req, res) {
  try {
    const result = await adminService.deleteGiftCard(req.params.id)
    auditService.log(req.admin?.id, 'DELETE', 'GiftCard', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Gift card not found' })
    req.log.error('Error deleting gift card: ' + err.message)
    res.status(500).json({ error: 'Failed to delete gift card' })
  }
}

async function listTrends(req, res) {
  try {
    const result = await adminService.getTrends(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing trends: ' + err.message)
    res.status(500).json({ error: 'Failed to load trends' })
  }
}

async function createTrend(req, res) {
  try {
    const trend = await adminService.createTrend(req.body)
    auditService.log(req.admin?.id, 'CREATE', 'Trend', trend.id, { title: trend.title }, req.ip).catch(() => {})
    res.status(201).json(trend)
  } catch (err) {
    req.log.error('Error creating trend: ' + err.message)
    res.status(500).json({ error: 'Failed to create trend' })
  }
}

async function updateTrend(req, res) {
  try {
    const trend = await adminService.updateTrend(req.params.id, req.body)
    auditService.log(req.admin?.id, 'UPDATE', 'Trend', trend.id, { title: trend.title }, req.ip).catch(() => {})
    res.json(trend)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Trend not found' })
    req.log.error('Error updating trend: ' + err.message)
    res.status(500).json({ error: 'Failed to update trend' })
  }
}

async function deleteTrend(req, res) {
  try {
    const result = await adminService.deleteTrend(req.params.id)
    auditService.log(req.admin?.id, 'DELETE', 'Trend', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Trend not found' })
    req.log.error('Error deleting trend: ' + err.message)
    res.status(500).json({ error: 'Failed to delete trend' })
  }
}

async function listBanners(req, res) {
  try {
    const result = await adminService.getBanners(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing banners: ' + err.message)
    res.status(500).json({ error: 'Failed to load banners' })
  }
}

async function createBanner(req, res) {
  try {
    const banner = await adminService.createBanner(req.body)
    auditService.log(req.admin?.id, 'CREATE', 'Banner', banner.id, { title: banner.title }, req.ip).catch(() => {})
    res.status(201).json(banner)
  } catch (err) {
    req.log.error('Error creating banner: ' + err.message)
    res.status(500).json({ error: 'Failed to create banner' })
  }
}

async function updateBanner(req, res) {
  try {
    const banner = await adminService.updateBanner(req.params.id, req.body)
    auditService.log(req.admin?.id, 'UPDATE', 'Banner', banner.id, { title: banner.title }, req.ip).catch(() => {})
    res.json(banner)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Banner not found' })
    req.log.error('Error updating banner: ' + err.message)
    res.status(500).json({ error: 'Failed to update banner' })
  }
}

async function deleteBanner(req, res) {
  try {
    const result = await adminService.deleteBanner(req.params.id)
    auditService.log(req.admin?.id, 'DELETE', 'Banner', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Banner not found' })
    req.log.error('Error deleting banner: ' + err.message)
    res.status(500).json({ error: 'Failed to delete banner' })
  }
}

async function listInfluencers(req, res) {
  try {
    const result = await adminService.getInfluencers(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing influencers: ' + err.message)
    res.status(500).json({ error: 'Failed to load influencers' })
  }
}

async function createInfluencer(req, res) {
  try {
    const influencer = await adminService.createInfluencer(req.body)
    auditService.log(req.admin?.id, 'CREATE', 'Influencer', influencer.id, { username: influencer.username }, req.ip).catch(() => {})
    res.status(201).json(influencer)
  } catch (err) {
    req.log.error('Error creating influencer: ' + err.message)
    res.status(500).json({ error: 'Failed to create influencer' })
  }
}

async function updateInfluencer(req, res) {
  try {
    const influencer = await adminService.updateInfluencer(req.params.id, req.body)
    auditService.log(req.admin?.id, 'UPDATE', 'Influencer', influencer.id, { username: influencer.username }, req.ip).catch(() => {})
    res.json(influencer)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Influencer not found' })
    req.log.error('Error updating influencer: ' + err.message)
    res.status(500).json({ error: 'Failed to update influencer' })
  }
}

async function deleteInfluencer(req, res) {
  try {
    const result = await adminService.deleteInfluencer(req.params.id)
    auditService.log(req.admin?.id, 'DELETE', 'Influencer', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Influencer not found' })
    req.log.error('Error deleting influencer: ' + err.message)
    res.status(500).json({ error: 'Failed to delete influencer' })
  }
}

async function listHomeBrands(req, res) {
  try {
    const result = await adminService.getHomeBrands(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing home brands: ' + err.message)
    res.status(500).json({ error: 'Failed to load home brands' })
  }
}

async function createHomeBrand(req, res) {
  try {
    const brand = await adminService.createHomeBrand(req.body)
    auditService.log(req.admin?.id, 'CREATE', 'HomeBrand', brand.id, { name: brand.name }, req.ip).catch(() => {})
    res.status(201).json(brand)
  } catch (err) {
    req.log.error('Error creating home brand: ' + err.message)
    res.status(500).json({ error: 'Failed to create home brand' })
  }
}

async function updateHomeBrand(req, res) {
  try {
    const brand = await adminService.updateHomeBrand(req.params.id, req.body)
    auditService.log(req.admin?.id, 'UPDATE', 'HomeBrand', brand.id, { name: brand.name }, req.ip).catch(() => {})
    res.json(brand)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Home brand not found' })
    req.log.error('Error updating home brand: ' + err.message)
    res.status(500).json({ error: 'Failed to update home brand' })
  }
}

async function deleteHomeBrand(req, res) {
  try {
    const result = await adminService.deleteHomeBrand(req.params.id)
    auditService.log(req.admin?.id, 'DELETE', 'HomeBrand', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Home brand not found' })
    req.log.error('Error deleting home brand: ' + err.message)
    res.status(500).json({ error: 'Failed to delete home brand' })
  }
}

async function listNewsletters(req, res) {
  try {
    const result = await adminService.getNewsletters(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing newsletters: ' + err.message)
    res.status(500).json({ error: 'Failed to load subscribers' })
  }
}

async function deleteNewsletter(req, res) {
  try {
    const result = await adminService.deleteNewsletter(req.params.id)
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Subscriber not found' })
    req.log.error('Error deleting subscriber: ' + err.message)
    res.status(500).json({ error: 'Failed to delete subscriber' })
  }
}

async function listSponsors(req, res) {
  try {
    const result = await adminService.getSponsors(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing sponsors: ' + err.message)
    res.status(500).json({ error: 'Failed to load sponsors' })
  }
}

async function deleteSponsor(req, res) {
  try {
    const result = await adminService.deleteSponsor(req.params.id)
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Sponsor not found' })
    req.log.error('Error deleting sponsor: ' + err.message)
    res.status(500).json({ error: 'Failed to delete sponsor' })
  }
}

async function listReturnRequests(req, res) {
  try {
    const result = await adminService.getReturnRequests(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing returns: ' + err.message)
    res.status(500).json({ error: 'Failed to load return requests' })
  }
}

async function updateReturnStatus(req, res) {
  try {
    const result = await adminService.updateReturnStatus(req.params.id, req.body.status)
    auditService.log(req.admin?.id, 'UPDATE_STATUS', 'ReturnRequest', req.params.id, { status: req.body.status }, req.ip).catch(() => {})

    const notificationService = require('../../services/notification.service')
    const returnRequest = await prisma.returnRequest.findUnique({
      where: { id: req.params.id },
      select: { userId: true, orderId: true },
    })
    if (returnRequest) {
      const isApproved = req.body.status === 'approved'
      notificationService.create({
        userId: returnRequest.userId,
        type: 'RETURN',
        title: isApproved ? 'Return Approved' : 'Return Rejected',
        message: isApproved
          ? `Your return request for order #${returnRequest.orderId.slice(-8)} has been approved.`
          : `Your return request for order #${returnRequest.orderId.slice(-8)} has been rejected.`,
        entityType: 'return',
        entityId: returnRequest.orderId,
        icon: isApproved ? 'check-circle' : 'x-circle',
        link: '/account/orders/' + returnRequest.orderId,
      }).catch(() => {})
    }

    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Return request not found' })
    req.log.error('Error updating return status: ' + err.message)
    res.status(500).json({ error: 'Failed to update return status' })
  }
}

async function listNotifications(req, res) {
  try {
    const result = await adminService.getNotifications(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing notifications: ' + err.message)
    res.status(500).json({ error: 'Failed to load notifications' })
  }
}

async function createNotification(req, res) {
  try {
    const notification = await adminService.createNotification(req.body)
    auditService.log(req.admin?.id, 'CREATE', 'Notification', notification.id, { title: notification.title }, req.ip).catch(() => {})
    res.status(201).json(notification)
  } catch (err) {
    req.log.error('Error creating notification: ' + err.message)
    res.status(500).json({ error: 'Failed to create notification' })
  }
}

async function deleteNotification(req, res) {
  try {
    const result = await adminService.deleteNotification(req.params.id)
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Notification not found' })
    req.log.error('Error deleting notification: ' + err.message)
    res.status(500).json({ error: 'Failed to delete notification' })
  }
}

async function listNewArrivalBanners(req, res) {
  try {
    const banners = await adminService.getNewArrivalBanners()
    res.json({ banners })
  } catch (err) {
    req.log.error('Error listing new arrival banners: ' + err.message)
    res.status(500).json({ error: 'Failed to load banners' })
  }
}

async function updateNewArrivalBanner(req, res) {
  try {
    const banner = await adminService.updateNewArrivalBanner(req.params.type, req.body)
    auditService.log(req.admin?.id, 'UPDATE', 'NewArrivalBanner', banner.id, { type: banner.type }, req.ip).catch(() => {})
    res.json(banner)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Banner not found' })
    req.log.error('Error updating new arrival banner: ' + err.message)
    res.status(500).json({ error: 'Failed to update banner' })
  }
}

async function listAuditLogs(req, res) {
  try {
    const result = await adminService.getAuditLogs(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing audit logs: ' + err.message)
    res.status(500).json({ error: 'Failed to load audit logs' })
  }
}

async function getDashboardStats(req, res) {
  try {
    const stats = await adminService.getDashboardStats()
    res.json(stats)
  } catch (err) {
    req.log.error('Error fetching dashboard stats: ' + err.message)
    res.status(500).json({ error: 'Failed to load dashboard stats' })
  }
}

module.exports = {
  listReviews, deleteReview,
  listCoupons, createCoupon, updateCoupon, deleteCoupon,
  listPages, createPage, updatePage, deletePage,
  listGiftCards, createGiftCard, updateGiftCard, deleteGiftCard,
  listTrends, createTrend, updateTrend, deleteTrend,
  listBanners, createBanner, updateBanner, deleteBanner,
  listInfluencers, createInfluencer, updateInfluencer, deleteInfluencer,
  listHomeBrands, createHomeBrand, updateHomeBrand, deleteHomeBrand,
  listNewsletters, deleteNewsletter,
  listSponsors, deleteSponsor,
  listReturnRequests, updateReturnStatus,
  listNotifications, createNotification, deleteNotification,
  listNewArrivalBanners, updateNewArrivalBanner,
  listAuditLogs, getDashboardStats,
}
