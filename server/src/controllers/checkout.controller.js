const checkoutService = require('../services/checkout.service')

async function getShipping(req, res) {
  try {
    const options = await checkoutService.getShippingOptions()
    res.json(options)
  } catch (err) {
    console.error('Error fetching shipping options:', err)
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
    console.error('Error creating order:', err)
    res.status(500).json({ error: 'Failed to create order' })
  }
}

module.exports = { getShipping, createOrder }
