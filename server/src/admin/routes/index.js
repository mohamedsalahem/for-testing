const express = require('express')
const router = express.Router()

const { adminAuth } = require('../middleware/auth')
const { sanitizeInput } = require('../../middleware/sanitize')
const V = require('../validators')
const multer = require('multer')

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (allowed.includes(file.mimetype)) cb(null, true)
    else cb(new Error('Invalid file type'), false)
  },
})

const authCtrl = require('../controllers/auth.admin.controller')
const productsCtrl = require('../controllers/products.admin.controller')
const ordersCtrl = require('../controllers/orders.admin.controller')
const catalogCtrl = require('../controllers/catalog.admin.controller')
const usersCtrl = require('../controllers/users.admin.controller')
const mgmtCtrl = require('../controllers/management.admin.controller')
const uploadCtrl = require('../controllers/upload.admin.controller')

router.post('/auth/login', sanitizeInput, V.validate(V.loginSchema), authCtrl.login)
router.post('/auth/refresh', authCtrl.refresh)
router.get('/auth/me', adminAuth, authCtrl.getProfile)
router.get('/auth/validate', adminAuth, authCtrl.validateSession)

router.get('/dashboard/stats', adminAuth, mgmtCtrl.getDashboardStats)

router.get('/products', adminAuth, V.validate(V.paginationQuerySchema, 'query'), productsCtrl.list)
router.get('/products/:id', adminAuth, productsCtrl.getById)
router.post('/products', adminAuth, sanitizeInput, V.validate(V.createProductSchema), productsCtrl.create)
router.put('/products/:id', adminAuth, sanitizeInput, V.validate(V.updateProductSchema), productsCtrl.update)
router.post('/products/:id/duplicate', adminAuth, productsCtrl.duplicate)
router.delete('/products/:id', adminAuth, productsCtrl.remove)

router.get('/categories', adminAuth, catalogCtrl.listCategories)
router.get('/categories/all', adminAuth, catalogCtrl.getAllCategories)
router.get('/categories/:id', adminAuth, catalogCtrl.getCategoryById)
router.post('/categories', adminAuth, sanitizeInput, V.validate(V.createCategorySchema), catalogCtrl.createCategory)
router.put('/categories/:id', adminAuth, sanitizeInput, V.validate(V.updateCategorySchema), catalogCtrl.updateCategory)
router.delete('/categories/:id', adminAuth, catalogCtrl.deleteCategory)

router.get('/brands', adminAuth, catalogCtrl.listBrands)
router.get('/brands/all', adminAuth, catalogCtrl.getAllBrands)
router.get('/brands/:id', adminAuth, catalogCtrl.getBrandById)
router.post('/brands', adminAuth, sanitizeInput, V.validate(V.createBrandSchema), catalogCtrl.createBrand)
router.put('/brands/:id', adminAuth, sanitizeInput, V.validate(V.updateBrandSchema), catalogCtrl.updateBrand)
router.delete('/brands/:id', adminAuth, catalogCtrl.deleteBrand)

router.get('/orders', adminAuth, ordersCtrl.list)
router.get('/orders/:id', adminAuth, ordersCtrl.getById)
router.put('/orders/:id/status', adminAuth, sanitizeInput, V.validate(V.updateOrderStatusSchema), ordersCtrl.updateStatus)

router.get('/users', adminAuth, usersCtrl.list)
router.get('/users/:id', adminAuth, usersCtrl.getById)
router.put('/users/:id', adminAuth, sanitizeInput, V.validate(V.updateUserSchema), usersCtrl.update)
router.delete('/users/:id', adminAuth, usersCtrl.remove)

router.get('/reviews', adminAuth, mgmtCtrl.listReviews)
router.delete('/reviews/:id', adminAuth, mgmtCtrl.deleteReview)

router.get('/coupons', adminAuth, mgmtCtrl.listCoupons)
router.post('/coupons', adminAuth, sanitizeInput, V.validate(V.createCouponSchema), mgmtCtrl.createCoupon)
router.put('/coupons/:id', adminAuth, sanitizeInput, V.validate(V.updateCouponSchema), mgmtCtrl.updateCoupon)
router.delete('/coupons/:id', adminAuth, mgmtCtrl.deleteCoupon)

router.get('/pages', adminAuth, mgmtCtrl.listPages)
router.post('/pages', adminAuth, sanitizeInput, V.validate(V.createPageSchema), mgmtCtrl.createPage)
router.put('/pages/:id', adminAuth, sanitizeInput, V.validate(V.updatePageSchema), mgmtCtrl.updatePage)
router.delete('/pages/:id', adminAuth, mgmtCtrl.deletePage)

router.get('/gift-cards', adminAuth, mgmtCtrl.listGiftCards)
router.post('/gift-cards', adminAuth, sanitizeInput, V.validate(V.createGiftCardSchema), mgmtCtrl.createGiftCard)
router.put('/gift-cards/:id', adminAuth, sanitizeInput, V.validate(V.updateGiftCardSchema), mgmtCtrl.updateGiftCard)
router.delete('/gift-cards/:id', adminAuth, mgmtCtrl.deleteGiftCard)

router.get('/trends', adminAuth, mgmtCtrl.listTrends)
router.post('/trends', adminAuth, sanitizeInput, V.validate(V.createTrendSchema), mgmtCtrl.createTrend)
router.put('/trends/:id', adminAuth, sanitizeInput, V.validate(V.updateTrendSchema), mgmtCtrl.updateTrend)
router.delete('/trends/:id', adminAuth, mgmtCtrl.deleteTrend)

router.get('/banners', adminAuth, mgmtCtrl.listBanners)
router.post('/banners', adminAuth, sanitizeInput, V.validate(V.createBannerSchema), mgmtCtrl.createBanner)
router.put('/banners/:id', adminAuth, sanitizeInput, V.validate(V.updateBannerSchema), mgmtCtrl.updateBanner)
router.delete('/banners/:id', adminAuth, mgmtCtrl.deleteBanner)

router.get('/influencers', adminAuth, mgmtCtrl.listInfluencers)
router.post('/influencers', adminAuth, sanitizeInput, V.validate(V.createInfluencerSchema), mgmtCtrl.createInfluencer)
router.put('/influencers/:id', adminAuth, sanitizeInput, V.validate(V.updateInfluencerSchema), mgmtCtrl.updateInfluencer)
router.delete('/influencers/:id', adminAuth, mgmtCtrl.deleteInfluencer)

router.get('/home-brands', adminAuth, mgmtCtrl.listHomeBrands)
router.post('/home-brands', adminAuth, sanitizeInput, V.validate(V.createHomeBrandSchema), mgmtCtrl.createHomeBrand)
router.put('/home-brands/:id', adminAuth, sanitizeInput, V.validate(V.updateHomeBrandSchema), mgmtCtrl.updateHomeBrand)
router.delete('/home-brands/:id', adminAuth, mgmtCtrl.deleteHomeBrand)

router.get('/newsletters', adminAuth, mgmtCtrl.listNewsletters)
router.delete('/newsletters/:id', adminAuth, mgmtCtrl.deleteNewsletter)

router.get('/sponsors', adminAuth, mgmtCtrl.listSponsors)
router.delete('/sponsors/:id', adminAuth, mgmtCtrl.deleteSponsor)

router.get('/returns', adminAuth, mgmtCtrl.listReturnRequests)
router.put('/returns/:id/status', adminAuth, sanitizeInput, V.validate(V.updateReturnStatusSchema), mgmtCtrl.updateReturnStatus)

router.get('/notifications', adminAuth, mgmtCtrl.listNotifications)
router.post('/notifications', adminAuth, sanitizeInput, V.validate(V.createNotificationSchema), mgmtCtrl.createNotification)
router.delete('/notifications/:id', adminAuth, mgmtCtrl.deleteNotification)

router.get('/new-arrival-banners', adminAuth, mgmtCtrl.listNewArrivalBanners)
router.put('/new-arrival-banners/:type', adminAuth, V.validate(V.updateNewArrivalBannerSchema), mgmtCtrl.updateNewArrivalBanner)

router.get('/audit-logs', adminAuth, mgmtCtrl.listAuditLogs)

const invoicesCtrl = require('../controllers/invoices.admin.controller')
router.get('/invoices', adminAuth, invoicesCtrl.list)
router.get('/invoices/:id', adminAuth, invoicesCtrl.getById)
router.get('/invoices/:id/download', adminAuth, invoicesCtrl.download)
router.post('/invoices/:id/regenerate', adminAuth, invoicesCtrl.regenerate)

router.post('/upload', adminAuth, upload.single('image'), uploadCtrl.uploadImage)
router.post('/upload/multiple', adminAuth, upload.array('images', 20), uploadCtrl.uploadMultipleImages)
router.delete('/upload/orphaned/cleanup', adminAuth, uploadCtrl.deleteOrphaned)
router.put('/upload/:publicId', adminAuth, upload.single('image'), uploadCtrl.replaceImage)
router.delete('/upload/:publicId', adminAuth, uploadCtrl.deleteImage)

module.exports = router
