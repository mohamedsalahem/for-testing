const express = require('express')
const router = express.Router()
const sponsorController = require('../controllers/sponsor.controller')
const { optionalAuth } = require('../middleware/auth')
const { validate, sponsorSchema } = require('../middleware/validate')

router.post('/', optionalAuth, validate(sponsorSchema), sponsorController.submitSponsor)

module.exports = router
