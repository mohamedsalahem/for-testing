const express = require('express')
const router = express.Router()
const authController = require('../controllers/auth.controller')
const { authenticate } = require('../middleware/auth')
const { validate, registerSchema, loginSchema, googleLoginSchema, updateProfileSchema, requestPasswordResetSchema, resetPasswordSchema, verifySecurityAnswerSchema, refreshTokenSchema } = require('../middleware/validate')

router.post('/register', validate(registerSchema), authController.register)
router.post('/login', validate(loginSchema), authController.login)
router.post('/google', validate(googleLoginSchema), authController.googleLogin)
router.post('/refresh', validate(refreshTokenSchema), authController.refresh)
router.post('/logout', authController.logout)
router.post('/password-reset/request', validate(requestPasswordResetSchema), authController.requestPasswordReset)
router.post('/password-reset/verify-security-answer', validate(verifySecurityAnswerSchema), authController.verifySecurityAnswer)
router.post('/password-reset/confirm', validate(resetPasswordSchema), authController.resetPassword)
router.get('/me', authenticate, authController.getMe)
router.put('/me', authenticate, validate(updateProfileSchema), authController.updateMe)

module.exports = router
