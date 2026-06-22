const express = require('express')
const router = express.Router()
const verificationService = require('../services/verification.service')

router.post('/verify-email', async (req, res) => {
  try {
    const { token } = req.body
    const result = await verificationService.verifyEmail(token)
    res.json(result)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    req.log.error('Error verifying email: ' + err.message)
    res.status(500).json({ error: 'Failed to verify email' })
  }
})

module.exports = router
