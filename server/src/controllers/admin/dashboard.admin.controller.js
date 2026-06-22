const dashboardService = require('../../services/dashboard.service')

async function getStats(req, res) {
  try {
    const stats = await dashboardService.getStats()
    res.json(stats)
  } catch (err) {
    req.log.error('Error fetching dashboard stats: ' + err.message)
    res.status(500).json({ error: 'Failed to load dashboard stats' })
  }
}

async function getOrdersByStatus(req, res) {
  try {
    const data = await dashboardService.getOrdersByStatus()
    res.json(data)
  } catch (err) {
    req.log.error('Error fetching orders by status: ' + err.message)
    res.status(500).json({ error: 'Failed to load orders by status' })
  }
}

async function getTopProducts(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 10
    const data = await dashboardService.getTopProducts(limit)
    res.json(data)
  } catch (err) {
    req.log.error('Error fetching top products: ' + err.message)
    res.status(500).json({ error: 'Failed to load top products' })
  }
}

async function getUserGrowth(req, res) {
  try {
    const data = await dashboardService.getUserGrowth()
    res.json(data)
  } catch (err) {
    req.log.error('Error fetching user growth: ' + err.message)
    res.status(500).json({ error: 'Failed to load user growth' })
  }
}

module.exports = { getStats, getOrdersByStatus, getTopProducts, getUserGrowth }
