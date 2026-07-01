const express = require('express')
const router = express.Router()
const invoiceController = require('../controllers/invoice.controller')
const { authenticate } = require('../middleware/auth')

router.use(authenticate)

router.get('/:id', invoiceController.getById)
router.get('/order/:orderId', invoiceController.getByOrder)
router.get('/:id/download', invoiceController.download)

module.exports = router
