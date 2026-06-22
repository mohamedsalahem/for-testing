const checkoutService = require('../services/checkout.service')

async function getShipping(req, res) {
  try {
    const options = await checkoutService.getShippingOptions()
    res.json(options)
  } catch (err) {
    req.log.error('Error fetching shipping options: ' + err.message)
    res.status(500).json({ error: 'Failed to load shipping options' })
  }
}

async function createOrder(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Please login to place an order', code: 'LOGIN_REQUIRED' })
    }
    const idempotencyKey = req.headers['x-idempotency-key'] || null
    const order = await checkoutService.createOrder(req.user.id, req.body, idempotencyKey)
    res.status(201).json(order)
  } catch (err) {
    if (err.status === 400) {
      const body = { error: err.message }
      if (err.code) body.code = err.code
      return res.status(400).json(body)
    }
    req.log.error('Error creating order: ' + err.message)
    res.status(500).json({ error: 'Failed to create order' })
  }
}

async function calculate(req, res) {
  try {
    const ident = {}
    if (req.user) ident.userId = req.user.id
    else if (req.headers['x-guest-id']) ident.guestId = req.headers['x-guest-id']
    else return res.status(400).json({ error: 'User or guest ID required' })

    const result = await checkoutService.calculate(ident, req.body)
    res.json(result)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    req.log.error('Error calculating checkout: ' + err.message)
    res.status(500).json({ error: 'Failed to calculate checkout' })
  }
}

module.exports = { getShipping, createOrder, calculate }
