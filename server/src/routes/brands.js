const express = require('express')
const router = express.Router()
const brandsController = require('../controllers/brands.controller')

router.get('/', brandsController.list)
router.get('/featured', brandsController.getFeatured)
router.get('/:slug', brandsController.getBySlug)

module.exports = router
