const express = require('express')
const router = express.Router()
const productsController = require('../controllers/products.controller')

router.get('/', productsController.list)
router.get('/featured', productsController.getFeatured)
router.get('/search', productsController.list)
router.get('/filters', productsController.getFilters)
router.get('/slug/:slug', productsController.getBySlug)
router.get('/:id', productsController.getById)

module.exports = router
