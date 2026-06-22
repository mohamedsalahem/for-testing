const express = require('express')
const router = express.Router()
const brandsController = require('../controllers/brands.controller')
const { validateQuery, listBrandsSchema } = require('../middleware/validate')

router.get('/', validateQuery(listBrandsSchema), brandsController.list)
router.get('/featured', brandsController.getFeatured)
router.get('/:slug', brandsController.getBySlug)

module.exports = router
