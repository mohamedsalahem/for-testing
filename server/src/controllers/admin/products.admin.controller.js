const productsService = require('../../services/products.service')
const auditService = require('../../services/audit.service')

async function createProduct(req, res) {
  try {
    const product = await productsService.createProduct(req.body)
    auditService.log(req.user?.id, 'CREATE', 'Product', product.id, { name: product.name }, req.ip).catch(() => {})
    res.status(201).json(product)
  } catch (err) {
    req.log.error('Error creating product: ' + err.message)
    res.status(500).json({ error: 'Failed to create product' })
  }
}

async function updateProduct(req, res) {
  try {
    const product = await productsService.updateProduct(req.params.id, req.body)
    auditService.log(req.user?.id, 'UPDATE', 'Product', product.id, { name: product.name }, req.ip).catch(() => {})
    res.json(product)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' })
    req.log.error('Error updating product: ' + err.message)
    res.status(500).json({ error: 'Failed to update product' })
  }
}

async function deleteProduct(req, res) {
  try {
    const result = await productsService.deleteProduct(req.params.id)
    auditService.log(req.user?.id, 'DELETE', 'Product', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' })
    req.log.error('Error deleting product: ' + err.message)
    res.status(500).json({ error: 'Failed to delete product' })
  }
}

module.exports = { createProduct, updateProduct, deleteProduct }
