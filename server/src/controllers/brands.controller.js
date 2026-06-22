const brandsService = require('../services/brands.service')

async function list(req, res) {
  try {
    const segment = req.query.segment
    let brands
    if (segment) {
      brands = await brandsService.getBrandsBySegment(segment)
    } else {
      brands = await brandsService.getAllBrands()
    }
    res.json(brands)
  } catch (err) {
    req.log.error('Error listing brands: ' + err.message)
    res.status(500).json({ error: 'Failed to load brands' })
  }
}

async function getFeatured(req, res) {
  try {
    const brands = await brandsService.getFeaturedBrands()
    res.json(brands)
  } catch (err) {
    req.log.error('Error fetching featured brands: ' + err.message)
    res.status(500).json({ error: 'Failed to load featured brands' })
  }
}

async function getBySlug(req, res) {
  try {
    const brand = await brandsService.getBrandBySlug(req.params.slug)
    if (!brand) return res.status(404).json({ error: 'Brand not found' })
    res.json(brand)
  } catch (err) {
    req.log.error('Error fetching brand: ' + err.message)
    res.status(500).json({ error: 'Failed to load brand' })
  }
}

module.exports = { list, getFeatured, getBySlug }
