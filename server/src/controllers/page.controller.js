const pageService = require('../services/page.service')

async function getBySlug(req, res) {
  try {
    const page = await pageService.getPublishedPage(req.params.slug)
    res.json(page)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    if (err.status === 400) return res.status(400).json({ error: err.message })
    req.log.error('Error fetching page: ' + err.message)
    res.status(500).json({ error: 'Failed to load page' })
  }
}

module.exports = { getBySlug }
