const categoriesService = require('../services/categories.service')

async function list(req, res) {
  try {
    const categories = await categoriesService.getWithProductCount()
    res.json(categories)
  } catch (err) {
    req.log.error('Error listing categories: ' + err.message)
    res.status(500).json({ error: 'Failed to load categories' })
  }
}

async function getBySlug(req, res) {
  try {
    const category = await categoriesService.getBySlug(req.params.slug)
    if (!category) return res.status(404).json({ error: 'Category not found' })
    res.json(category)
  } catch (err) {
    req.log.error('Error fetching category: ' + err.message)
    res.status(500).json({ error: 'Failed to load category' })
  }
}

module.exports = { list, getBySlug }
