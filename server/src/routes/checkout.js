const express = require('express')
const router = express.Router()
const checkoutController = require('../controllers/checkout.controller')
const { optionalAuth } = require('../middleware/auth')

router.get('/shipping', checkoutController.getShipping) // public: shipping rates
router.post('/', optionalAuth, checkoutController.createOrder)

module.exports = router
