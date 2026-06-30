const menuService = require('../services/menu.service')

async function getMenu(req, res) {
  try {
    const menu = await menuService.getMenu()
    res.json(menu)
  } catch (err) {
    req.log.error('Error fetching menu: ' + err.message)
    res.status(500).json({ error: 'Failed to load menu' })
  }
}

module.exports = { getMenu }