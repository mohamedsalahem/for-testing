const trendsService = require('../services/trends.service')

async function list(req, res) {
  try {
    const trends = await trendsService.getAll()
    res.json(trends)
  } catch (err) {
    console.error('Error fetching trends:', err)
    res.status(500).json({ error: 'Failed to load trends' })
  }
}

async function getById(req, res) {
  try {
    const trend = await trendsService.getById(req.params.id)
    res.json(trend)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    console.error('Error fetching trend:', err)
    res.status(500).json({ error: 'Failed to load trend' })
  }
}

module.exports = { list, getById }
