const productsService = require('../services/products.service')
const suggestionsService = require('../services/suggestions.service')
const { productToDTO, productListToDTO } = require('../dto/product.dto')

async function list(req, res) {
  try {
    const { products, total, page, limit } = await productsService.getProducts(req.query)
    res.json(productListToDTO(products, total, page, limit))
  } catch (err) {
    req.log.error('Error listing products: ' + err.message)
    res.status(500).json({ error: 'Failed to load products' })
  }
}

async function getById(req, res) {
  try {
    const product = await productsService.getProductById(req.params.id)
    if (!product) return res.status(404).json({ error: 'Product not found' })
    res.json(productToDTO(product))
  } catch (err) {
    req.log.error('Error fetching product: ' + err.message)
    res.status(500).json({ error: 'Failed to load product' })
  }
}

async function getBySlug(req, res) {
  try {
    const product = await productsService.getProductBySlug(req.params.slug)
    if (!product) return res.status(404).json({ error: 'Product not found' })
    res.json(productToDTO(product))
  } catch (err) {
    req.log.error('Error fetching product by slug: ' + err.message)
    res.status(500).json({ error: 'Failed to load product' })
  }
}

async function getFeatured(req, res) {
  try {
    const products = await productsService.getFeaturedProducts()
    res.json(products.map(productToDTO))
  } catch (err) {
    req.log.error('Error fetching featured products: ' + err.message)
    res.status(500).json({ error: 'Failed to load featured products' })
  }
}

async function getFilters(req, res) {
  try {
    const filters = await productsService.getFilters()
    res.json(filters)
  } catch (err) {
    req.log.error('Error fetching filters: ' + err.message)
    res.status(500).json({ error: 'Failed to load filters' })
  }
}

async function getRelated(req, res) {
  try {
    const products = await productsService.getRelatedProducts(req.params.id)
    res.json({ products: products.map(productToDTO) })
  } catch (err) {
    req.log.error('Error fetching related products: ' + err.message)
    res.status(500).json({ error: 'Failed to load related products' })
  }
}

async function recordView(req, res) {
  try {
    if (!req.user) return res.status(204).end()
    await productsService.recordProductView(req.user.id, req.params.id)
    res.status(204).end()
  } catch (err) {
    req.log.error('Error recording product view: ' + err.message)
    res.status(204).end()
  }
}

async function getSuggestions(req, res) {
  try {
    const result = await suggestionsService.getSuggestions(req.query.q)
    res.json(result)
  } catch (err) {
    req.log.error('Error fetching suggestions: ' + err.message)
    res.status(500).json({ error: 'Failed to load suggestions' })
  }
}

async function getRecentViews(req, res) {
  try {
    if (!req.user) return res.json([])
    const items = await productsService.getRecentlyViewed(req.user.id)
    res.json(items)
  } catch (err) {
    req.log.error('Error fetching recently viewed: ' + err.message)
    res.status(500).json({ error: 'Failed to load recently viewed' })
  }
}

module.exports = { list, getById, getBySlug, getFeatured, getFilters, getRelated, recordView, getRecentViews, getSuggestions }
