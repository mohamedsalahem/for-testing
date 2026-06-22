const express = require('express')
const router = express.Router()
const pageController = require('../controllers/page.controller')

router.get('/:slug', pageController.getBySlug)

module.exports = router
