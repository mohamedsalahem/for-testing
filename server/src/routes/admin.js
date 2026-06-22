const express = require('express')
const router = express.Router()
const { authenticate, requireRole } = require('../middleware/auth')

const productsAdminController = require('../controllers/admin/products.admin.controller')
const ordersAdminController = require('../controllers/admin/orders.admin.controller')
const catalogAdminController = require('../controllers/admin/catalog.admin.controller')
const dashboardAdminController = require('../controllers/admin/dashboard.admin.controller')
const usersAdminController = require('../controllers/admin/users.admin.controller')

router.use(authenticate)
router.use(requireRole('admin'))

const couponAdminController = require('../controllers/admin/coupon.admin.controller')
const pageAdminController = require('../controllers/admin/page.admin.controller')
const { validate, validateQuery, adminListOrdersSchema, getTopProductsSchema, createProductSchema, updateProductSchema, createCategorySchema, createBrandSchema, updateOrderStatusSchema, createCouponSchema, updateCouponSchema, createPageSchema, updatePageSchema } = require('../middleware/validate')

router.post('/products', validate(createProductSchema), productsAdminController.createProduct)
router.put('/products/:id', validate(updateProductSchema), productsAdminController.updateProduct)
router.delete('/products/:id', productsAdminController.deleteProduct)

router.get('/orders', validateQuery(adminListOrdersSchema), ordersAdminController.listOrders)
router.get('/orders/:id', ordersAdminController.getOrderById)
router.put('/orders/:id/status', validate(updateOrderStatusSchema), ordersAdminController.updateOrderStatus)

router.post('/categories', validate(createCategorySchema), catalogAdminController.createCategory)
router.post('/brands', validate(createBrandSchema), catalogAdminController.createBrand)

router.get('/dashboard/stats', dashboardAdminController.getStats)
router.get('/dashboard/orders-by-status', dashboardAdminController.getOrdersByStatus)
router.get('/dashboard/top-products', validateQuery(getTopProductsSchema), dashboardAdminController.getTopProducts)
router.get('/dashboard/user-growth', dashboardAdminController.getUserGrowth)

router.get('/users', usersAdminController.listUsers)

router.get('/coupons', couponAdminController.listCoupons)
router.post('/coupons', validate(createCouponSchema), couponAdminController.createCoupon)
router.put('/coupons/:id', validate(updateCouponSchema), couponAdminController.updateCoupon)
router.delete('/coupons/:id', couponAdminController.deleteCoupon)

router.get('/pages', pageAdminController.listPages)
router.post('/pages', validate(createPageSchema), pageAdminController.createPage)
router.put('/pages/:id', validate(updatePageSchema), pageAdminController.updatePage)
router.delete('/pages/:id', pageAdminController.deletePage)

module.exports = router
