const express = require('express')
const router = express.Router()
const couponController = require('../controllers/coupon.controller')
const { validate: validateSchema, couponValidateSchema } = require('../middleware/validate')

router.post('/validate', validateSchema(couponValidateSchema), couponController.validate)

module.exports = router
