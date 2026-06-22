const newsletterService = require('../services/newsletter.service')

async function subscribe(req, res) {
  try {
    const result = await newsletterService.subscribe(req.body.email)
    res.json(result)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    req.log.error('Error subscribing to newsletter: ' + err.message)
    res.status(500).json({ error: 'Failed to subscribe' })
  }
}

module.exports = { subscribe }
