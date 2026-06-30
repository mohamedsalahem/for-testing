const adminService = require('../services/admin.service')
const auditService = require('../../services/audit.service')

async function listCategories(req, res) {
  try {
    const result = await adminService.getCategories(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing categories: ' + err.message)
    res.status(500).json({ error: 'Failed to load categories' })
  }
}

async function getAllCategories(req, res) {
  try {
    const categories = await adminService.getAllCategories()
    res.json({ categories })
  } catch (err) {
    req.log.error('Error fetching all categories: ' + err.message)
    res.status(500).json({ error: 'Failed to load categories' })
  }
}

async function getCategoryById(req, res) {
  try {
    const category = await adminService.getCategoryById(req.params.id)
    res.json(category)
  } catch (err) {
    if (err.message === 'Category not found') return res.status(404).json({ error: err.message })
    req.log.error('Error fetching category: ' + err.message)
    res.status(500).json({ error: 'Failed to load category' })
  }
}

async function createCategory(req, res) {
  try {
    const category = await adminService.createCategory(req.body)
    auditService.log(req.admin?.id, 'CREATE', 'Category', category.id, { name: category.name }, req.ip).catch(() => {})
    res.status(201).json(category)
  } catch (err) {
    req.log.error('Error creating category: ' + err.message)
    res.status(500).json({ error: 'Failed to create category' })
  }
}

async function updateCategory(req, res) {
  try {
    const category = await adminService.updateCategory(req.params.id, req.body)
    auditService.log(req.admin?.id, 'UPDATE', 'Category', category.id, { name: category.name }, req.ip).catch(() => {})
    res.json(category)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Category not found' })
    req.log.error('Error updating category: ' + err.message)
    res.status(500).json({ error: 'Failed to update category' })
  }
}

async function deleteCategory(req, res) {
  try {
    const result = await adminService.deleteCategory(req.params.id)
    auditService.log(req.admin?.id, 'DELETE', 'Category', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Category not found' })
    req.log.error('Error deleting category: ' + err.message)
    res.status(500).json({ error: 'Failed to delete category' })
  }
}

async function listBrands(req, res) {
  try {
    const result = await adminService.getBrands(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing brands: ' + err.message)
    res.status(500).json({ error: 'Failed to load brands' })
  }
}

async function getAllBrands(req, res) {
  try {
    const brands = await adminService.getAllBrands()
    res.json({ brands })
  } catch (err) {
    req.log.error('Error fetching all brands: ' + err.message)
    res.status(500).json({ error: 'Failed to load brands' })
  }
}

async function getBrandById(req, res) {
  try {
    const brand = await adminService.getBrandById(req.params.id)
    res.json(brand)
  } catch (err) {
    if (err.message === 'Brand not found') return res.status(404).json({ error: err.message })
    req.log.error('Error fetching brand: ' + err.message)
    res.status(500).json({ error: 'Failed to load brand' })
  }
}

async function createBrand(req, res) {
  try {
    const brand = await adminService.createBrand(req.body)
    auditService.log(req.admin?.id, 'CREATE', 'Brand', brand.id, { name: brand.name }, req.ip).catch(() => {})
    res.status(201).json(brand)
  } catch (err) {
    req.log.error('Error creating brand: ' + err.message)
    res.status(500).json({ error: 'Failed to create brand' })
  }
}

async function updateBrand(req, res) {
  try {
    const brand = await adminService.updateBrand(req.params.id, req.body)
    auditService.log(req.admin?.id, 'UPDATE', 'Brand', brand.id, { name: brand.name }, req.ip).catch(() => {})
    res.json(brand)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Brand not found' })
    req.log.error('Error updating brand: ' + err.message)
    res.status(500).json({ error: 'Failed to update brand' })
  }
}

async function deleteBrand(req, res) {
  try {
    const result = await adminService.deleteBrand(req.params.id)
    auditService.log(req.admin?.id, 'DELETE', 'Brand', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Brand not found' })
    req.log.error('Error deleting brand: ' + err.message)
    res.status(500).json({ error: 'Failed to delete brand' })
  }
}

module.exports = {
  listCategories, getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory,
  listBrands, getAllBrands, getBrandById, createBrand, updateBrand, deleteBrand,
}
