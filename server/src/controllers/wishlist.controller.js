const wishlistService = require('../services/wishlist.service')

async function getWishlist(req, res) {
  try {
    const items = await wishlistService.getWishlist(req.user.id)
    res.json(items)
  } catch (err) {
    req.log.error('Error fetching wishlist: ' + err.message)
    res.status(500).json({ error: 'Failed to load wishlist' })
  }
}

async function addItem(req, res) {
  try {
    const item = await wishlistService.addItem(req.user.id, req.body)
    res.status(201).json(item)
  } catch (err) {
    if (err.status === 400 || err.status === 404) {
      const body = { error: err.message }
      if (err.code) body.code = err.code
      return res.status(err.status).json(body)
    }
    req.log.error('Error adding to wishlist: ' + err.message)
    res.status(500).json({ error: 'Failed to add item' })
  }
}

async function removeItem(req, res) {
  try {
    const result = await wishlistService.removeItem(req.user.id, req.params.id)
    res.json(result)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error removing wishlist item: ' + err.message)
    res.status(500).json({ error: 'Failed to remove item' })
  }
}

async function removeItems(req, res) {
  try {
    const result = await wishlistService.removeItems(req.user.id, req.body.ids)
    res.json(result)
  } catch (err) {
    if (err.status === 400 || err.status === 404) {
      return res.status(err.status).json({ error: err.message })
    }
    req.log.error('Error removing wishlist items: ' + err.message)
    res.status(500).json({ error: 'Failed to remove items' })
  }
}

async function clearAll(req, res) {
  try {
    const result = await wishlistService.clearAll(req.user.id)
    res.json(result)
  } catch (err) {
    req.log.error('Error clearing wishlist: ' + err.message)
    res.status(500).json({ error: 'Failed to clear wishlist' })
  }
}

module.exports = { getWishlist, addItem, removeItem, removeItems, clearAll }
