const express = require('express')
const router = express.Router()
const wishlistController = require('../controllers/wishlist.controller')
const { authenticate } = require('../middleware/auth')

router.use(authenticate)

router.get('/', wishlistController.getWishlist)
router.post('/items', wishlistController.addItem)
router.delete('/items/:id', wishlistController.removeItem)

module.exports = router
