const express = require('express')
const router = express.Router()
const cartController = require('../controllers/cart.controller')
const { optionalAuth } = require('../middleware/auth')
const { validate, validateQuery, addCartItemSchema, updateCartItemSchema, listCartSchema } = require('../middleware/validate')

router.use(optionalAuth)

router.get('/', validateQuery(listCartSchema), cartController.getCart)
router.post('/items', validate(addCartItemSchema), cartController.addItem)
router.put('/items/:id', validate(updateCartItemSchema), cartController.updateItem)
router.delete('/items/:id', cartController.removeItem)

module.exports = router
