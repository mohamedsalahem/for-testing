const contactService = require('../services/contact.service')

async function submitContact(req, res) {
  try {
    const result = await contactService.submitContact(req.body)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit contact form' })
  }
}

module.exports = { submitContact }
