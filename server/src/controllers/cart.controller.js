const cartService = require('../services/cart.service')
const { cartToDTO } = require('../dto/cart.dto')

function cartIdent(req) {
  if (req.user) return { userId: req.user.id }
  const guestId = req.headers['x-guest-id']
  if (guestId) return { guestId }
  return {}
}

async function getCart(req, res) {
  try {
    const ident = cartIdent(req)
    if (!ident.userId && !ident.guestId) {
      return res.json({ id: null, CartItem: [] })
    }
    const cart = await cartService.getCart(ident)
    res.json(cartToDTO(cart))
  } catch (err) {
    req.log.error('Error fetching cart: ' + err.message)
    res.status(500).json({ error: 'Failed to load cart' })
  }
}

async function addItem(req, res) {
  try {
    const ident = cartIdent(req)
    if (!ident.userId && !ident.guestId) {
      return res.status(400).json({ error: 'Guest ID required' })
    }
    const item = await cartService.addItem(ident, req.body)
    res.status(201).json(item)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    if (err.status === 400) return res.status(400).json({ error: err.message })
    req.log.error('Error adding to cart: ' + err.message)
    res.status(500).json({ error: 'Failed to add item' })
  }
}

async function updateItem(req, res) {
  try {
    const ident = cartIdent(req)
    if (!ident.userId && !ident.guestId) {
      return res.status(400).json({ error: 'Guest ID required' })
    }
    const item = await cartService.updateItem(ident, req.params.id, req.body)
    res.json(item)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    if (err.status === 400) return res.status(400).json({ error: err.message })
    req.log.error('Error updating cart item: ' + err.message)
    res.status(500).json({ error: 'Failed to update item' })
  }
}

async function removeItem(req, res) {
  try {
    const ident = cartIdent(req)
    if (!ident.userId && !ident.guestId) {
      return res.status(400).json({ error: 'Guest ID required' })
    }
    const result = await cartService.removeItem(ident, req.params.id)
    res.json(result)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error removing cart item: ' + err.message)
    res.status(500).json({ error: 'Failed to remove item' })
  }
}

async function removeItems(req, res) {
  try {
    const ident = cartIdent(req)
    if (!ident.userId && !ident.guestId) {
      return res.status(400).json({ error: 'Guest ID required' })
    }
    const result = await cartService.removeItems(ident, req.body.ids)
    res.json(result)
  } catch (err) {
    if (err.status === 400 || err.status === 404) {
      return res.status(err.status).json({ error: err.message })
    }
    req.log.error('Error removing cart items: ' + err.message)
    res.status(500).json({ error: 'Failed to remove items' })
  }
}

async function clearAll(req, res) {
  try {
    const ident = cartIdent(req)
    if (!ident.userId && !ident.guestId) {
      return res.status(400).json({ error: 'Guest ID required' })
    }
    const result = await cartService.clearAll(ident)
    res.json(result)
  } catch (err) {
    req.log.error('Error clearing cart: ' + err.message)
    res.status(500).json({ error: 'Failed to clear cart' })
  }
}

module.exports = { getCart, addItem, updateItem, removeItem, removeItems, clearAll }
