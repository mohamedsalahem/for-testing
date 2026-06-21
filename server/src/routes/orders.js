const express = require('express')
const router = express.Router()
const ordersController = require('../controllers/orders.controller')
const { authenticate } = require('../middleware/auth')

router.use(authenticate)

router.get('/', ordersController.list)
router.get('/:id', ordersController.getById)

module.exports = router
