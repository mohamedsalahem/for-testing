const couponService = require('../services/coupon.service')

async function validate(req, res) {
  try {
    const coupon = await couponService.validateCoupon(req.body.code)
    res.json({
      valid: true,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
    })
  } catch (err) {
    if (err.status === 400 || err.status === 404) {
      return res.status(400).json({ valid: false, error: err.message })
    }
    req.log.error('Error validating coupon: ' + err.message)
    res.status(500).json({ error: 'Failed to validate coupon' })
  }
}

module.exports = { validate }
