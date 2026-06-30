const sponsorService = require('../services/sponsor.service')

async function submitSponsor(req, res) {
  try {
    const senderEmail = req.user ? req.user.email : null
    const result = await sponsorService.submitSponsor({ ...req.body, senderEmail })
    res.json(result)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    req.log.error('Error submitting sponsor: ' + err.message)
    res.status(500).json({ error: 'Failed to submit sponsor form' })
  }
}

module.exports = { submitSponsor }
