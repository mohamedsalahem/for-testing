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

async function getDenominations(req, res) {
  try {
    const denominations = giftCardService.getDenominations()
    res.json(denominations)
  } catch (err) {
    req.log.error('Error fetching denominations: ' + err.message)
    res.status(500).json({ error: 'Failed to load denominations' })
  }
}

module.exports = { validate, getDenominations }
