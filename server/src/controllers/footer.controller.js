const footerService = require('../services/footer.service')

async function getFooter(req, res) {
  try {
    const data = await footerService.getFooter()
    res.json(data)
  } catch (err) {
    req.log.error('Error fetching footer data: ' + err.message)
    res.status(500).json({ error: 'Failed to load footer data' })
  }
}

module.exports = { getFooter }