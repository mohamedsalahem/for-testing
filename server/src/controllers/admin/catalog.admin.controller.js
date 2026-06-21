const categoriesService = require('../../services/categories.service')
const brandsService = require('../../services/brands.service')

async function createCategory(req, res) {
  try {
    const category = await categoriesService.createCategory(req.body)
    res.status(201).json(category)
  } catch (err) {
    console.error('Error creating category:', err)
    res.status(500).json({ error: 'Failed to create category' })
  }
}

async function createBrand(req, res) {
  try {
    const brand = await brandsService.createBrand(req.body)
    res.status(201).json(brand)
  } catch (err) {
    console.error('Error creating brand:', err)
    res.status(500).json({ error: 'Failed to create brand' })
  }
}

module.exports = { createCategory, createBrand }
