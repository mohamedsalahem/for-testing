const express = require('express')
const router = express.Router()
const newsletterController = require('../controllers/newsletter.controller')
const { validate: validateSchema, newsletterSchema } = require('../middleware/validate')

router.post('/', validateSchema(newsletterSchema), newsletterController.subscribe)

module.exports = router
