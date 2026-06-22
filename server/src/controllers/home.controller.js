const homeService = require('../services/home.service')

async function getCarousels(req, res) {
  try {
    const data = await homeService.getCarousels()
    res.json(data)
  } catch (err) {
    req.log.error('Error fetching carousels: ' + err.message)
    res.status(500).json({ error: 'Failed to load carousels' })
  }
}

async function getBrands(req, res) {
  try {
    const data = await homeService.getBrands()
    res.json(data)
  } catch (err) {
    req.log.error('Error fetching brands: ' + err.message)
    res.status(500).json({ error: 'Failed to load brands' })
  }
}

async function getBanners(req, res) {
  try {
    const data = await homeService.getBanners()
    res.json(data)
  } catch (err) {
    req.log.error('Error fetching banners: ' + err.message)
    res.status(500).json({ error: 'Failed to load banners' })
  }
}

async function getTrends(req, res) {
  try {
    const data = await homeService.getTrends()
    res.json(data)
  } catch (err) {
    req.log.error('Error fetching trends: ' + err.message)
    res.status(500).json({ error: 'Failed to load trends' })
  }
}

module.exports = { getCarousels, getBrands, getBanners, getTrends }
