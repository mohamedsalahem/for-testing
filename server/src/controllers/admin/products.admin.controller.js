const productsService = require('../../services/products.service')

async function createProduct(req, res) {
  try {
    const product = await productsService.createProduct(req.body)
    res.status(201).json(product)
  } catch (err) {
    console.error('Error creating product:', err)
    res.status(500).json({ error: 'Failed to create product' })
  }
}

async function updateProduct(req, res) {
  try {
    const product = await productsService.updateProduct(req.params.id, req.body)
    res.json(product)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' })
    console.error('Error updating product:', err)
    res.status(500).json({ error: 'Failed to update product' })
  }
}

async function deleteProduct(req, res) {
  try {
    const result = await productsService.deleteProduct(req.params.id)
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' })
    console.error('Error deleting product:', err)
    res.status(500).json({ error: 'Failed to delete product' })
  }
}

module.exports = { createProduct, updateProduct, deleteProduct }
