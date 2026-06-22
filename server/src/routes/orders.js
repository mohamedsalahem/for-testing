const express = require('express')
const router = express.Router()
const ordersController = require('../controllers/orders.controller')
const returnController = require('../controllers/return.controller')
const { authenticate } = require('../middleware/auth')
const { validate, validateQuery, listOrdersSchema, createReturnRequestSchema } = require('../middleware/validate')

router.use(authenticate)

router.get('/', validateQuery(listOrdersSchema), ordersController.list)
router.get('/:id', ordersController.getById)
router.post('/:id/return-request', validate(createReturnRequestSchema), returnController.requestReturn)
router.get('/:id/return-status', returnController.getReturnStatus)

module.exports = router
