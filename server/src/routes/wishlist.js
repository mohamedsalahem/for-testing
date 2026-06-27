const express = require('express')
const router = express.Router()
const wishlistController = require('../controllers/wishlist.controller')
const { authenticate } = require('../middleware/auth')
const { validate, addWishlistItemSchema, bulkDeleteWishlistSchema } = require('../middleware/validate')

router.use(authenticate)

router.get('/', wishlistController.getWishlist)
router.post('/items', validate(addWishlistItemSchema), wishlistController.addItem)
router.delete('/all', wishlistController.clearAll)
router.delete('/items', validate(bulkDeleteWishlistSchema), wishlistController.removeItems)
router.delete('/items/:id', wishlistController.removeItem)

module.exports = router
