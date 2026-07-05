const express = require('express')
const router = express.Router()
const ctrl = require('../controllers/newArrivalBanner.controller')

router.get('/', ctrl.list)

module.exports = router
