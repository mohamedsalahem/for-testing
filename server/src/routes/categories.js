const express = require('express')
const router = express.Router()
const categoriesController = require('../controllers/categories.controller')
const { validateQuery, listCategoriesSchema } = require('../middleware/validate')

router.get('/', validateQuery(listCategoriesSchema), categoriesController.list)
router.get('/:slug', categoriesController.getBySlug)

module.exports = router
