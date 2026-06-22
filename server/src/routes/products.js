const express = require('express')
const router = express.Router()
const productsController = require('../controllers/products.controller')
const reviewController = require('../controllers/review.controller')
const { authenticate } = require('../middleware/auth')
const { validate: validateSchema, validateQuery, listProductsSchema, createReviewSchema, updateReviewSchema } = require('../middleware/validate')

router.get('/', validateQuery(listProductsSchema), productsController.list)
router.get('/featured', productsController.getFeatured)
router.get('/filters', productsController.getFilters)
router.get('/slug/:slug', productsController.getBySlug)
router.get('/:id/related', productsController.getRelated)
router.get('/:id', productsController.getById)
router.get('/:id/reviews', reviewController.getReviews)
router.post('/:id/reviews', authenticate, validateSchema(createReviewSchema), reviewController.createReview)
router.put('/:id/reviews', authenticate, validateSchema(updateReviewSchema), reviewController.updateReview)

module.exports = router
