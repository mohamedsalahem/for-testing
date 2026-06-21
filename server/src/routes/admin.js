const express = require('express')
const router = express.Router()
const { authenticate, requireRole } = require('../middleware/auth')

const productsAdminController = require('../controllers/admin/products.admin.controller')
const ordersAdminController = require('../controllers/admin/orders.admin.controller')
const catalogAdminController = require('../controllers/admin/catalog.admin.controller')
const usersAdminController = require('../controllers/admin/users.admin.controller')

router.use(authenticate)
router.use(requireRole('admin'))

router.post('/products', productsAdminController.createProduct)
router.put('/products/:id', productsAdminController.updateProduct)
router.delete('/products/:id', productsAdminController.deleteProduct)

router.get('/orders', ordersAdminController.listOrders)
router.get('/orders/:id', ordersAdminController.getOrderById)
router.put('/orders/:id/status', ordersAdminController.updateOrderStatus)

router.post('/categories', catalogAdminController.createCategory)
router.post('/brands', catalogAdminController.createBrand)

router.get('/users', usersAdminController.listUsers)

module.exports = router
