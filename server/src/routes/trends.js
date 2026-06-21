const express = require('express')
const router = express.Router()
const trendsController = require('../controllers/trends.controller')

router.get('/', trendsController.list)
router.get('/:id', trendsController.getById)

module.exports = router
