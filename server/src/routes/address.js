const express = require('express')
const router = express.Router()
const addressController = require('../controllers/address.controller')
const { authenticate } = require('../middleware/auth')
const { validate: validateSchema, validateQuery, createAddressSchema, updateAddressSchema, listAddressesSchema } = require('../middleware/validate')

router.use(authenticate)

router.get('/', validateQuery(listAddressesSchema), addressController.list)
router.post('/', validateSchema(createAddressSchema), addressController.create)
router.put('/:id', validateSchema(updateAddressSchema), addressController.update)
router.delete('/:id', addressController.remove)

module.exports = router
