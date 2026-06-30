const express = require('express')
const router = express.Router()
const giftCardController = require('../controllers/giftcard.controller')
const { validate: validateSchema, giftCardValidateSchema } = require('../middleware/validate')

router.post('/validate', validateSchema(giftCardValidateSchema), giftCardController.validate)
router.get('/denominations', giftCardController.getDenominations)

module.exports = router
