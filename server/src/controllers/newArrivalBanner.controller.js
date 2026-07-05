const bannerService = require('../services/newArrivalBanner.service')

async function list(req, res) {
  try {
    const banners = await bannerService.getBanners()
    res.json({ banners })
  } catch (err) {
    req.log.error('Error listing new arrival banners: ' + err.message)
    res.status(500).json({ error: 'Failed to load banners' })
  }
}

module.exports = { list }
