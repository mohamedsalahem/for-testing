const express = require('express')
const router = express.Router()
const checkoutController = require('../controllers/checkout.controller')
const { optionalAuth } = require('../middleware/auth')
const { validate, createOrderSchema, calculateCheckoutSchema } = require('../middleware/validate')

router.get('/shipping', checkoutController.getShipping)
router.post('/calculate', optionalAuth, validate(calculateCheckoutSchema), checkoutController.calculate)
router.post('/', optionalAuth, validate(createOrderSchema), checkoutController.createOrder)

module.exports = router
