const express = require('express')
const router = express.Router()
const authController = require('../controllers/auth.controller')
const { authenticate } = require('../middleware/auth')

router.post('/register', authController.register)
router.post('/login', authController.login)
router.post('/google', authController.googleLogin)
router.post('/logout', authController.logout)
router.post('/password-reset/request', authController.requestPasswordReset)
router.post('/password-reset/confirm', authController.resetPassword)
router.get('/me', authenticate, authController.getMe)
router.put('/me', authenticate, authController.updateMe)

module.exports = router
