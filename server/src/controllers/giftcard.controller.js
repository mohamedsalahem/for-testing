const giftCardService = require('../services/giftcard.service')

async function validate(req, res) {
  try {
    const result = await giftCardService.validateGiftCard(req.body.code)
    res.json({ valid: true, ...result })
  } catch (err) {
    if (err.status === 400 || err.status === 404) {
      return res.status(400).json({ valid: false, error: err.message })
    }
    req.log.error('Error validating gift card: ' + err.message)
    res.status(500).json({ error: 'Failed to validate gift card' })
  }
}

module.exports = { validate }
