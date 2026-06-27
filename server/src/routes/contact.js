const express = require('express')
const router = express.Router()
const contactController = require('../controllers/contact.controller')
const { validate: validateSchema, contactSchema } = require('../middleware/validate')

router.post('/', validateSchema(contactSchema), contactController.submitContact)

module.exports = router
