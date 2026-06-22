const returnService = require('../services/return.service')

async function requestReturn(req, res) {
  try {
    const result = await returnService.requestReturn(req.user.id, req.params.id, req.body.reason)
    res.status(201).json(result)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 404) return res.status(404).json({ error: err.message })
    if (err.status === 409) return res.status(409).json({ error: err.message })
    req.log.error('Error requesting return: ' + err.message)
    res.status(500).json({ error: 'Failed to request return' })
  }
}

async function getReturnStatus(req, res) {
  try {
    const result = await returnService.getReturnStatus(req.user.id, req.params.id)
    res.json(result)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error fetching return status: ' + err.message)
    res.status(500).json({ error: 'Failed to fetch return status' })
  }
}

module.exports = { requestReturn, getReturnStatus }
