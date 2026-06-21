const express = require('express')
const router = express.Router()
const cartController = require('../controllers/cart.controller')
const { optionalAuth } = require('../middleware/auth')

router.use(optionalAuth)

router.get('/', cartController.getCart)
router.post('/items', cartController.addItem)
router.put('/items/:id', cartController.updateItem)
router.delete('/items/:id', cartController.removeItem)

module.exports = router
