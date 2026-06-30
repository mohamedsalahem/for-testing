const express = require('express')
const router = express.Router()
const footerController = require('../controllers/footer.controller')

router.get('/', footerController.getFooter)

module.exports = router