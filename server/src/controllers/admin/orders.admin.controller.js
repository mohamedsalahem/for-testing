const ordersService = require('../../services/orders.service')
const auditService = require('../../services/audit.service')

async function listOrders(req, res) {
  try {
    const { page, limit } = req.query
    const result = await ordersService.getAllOrders({ page, limit })
    res.json(result)
  } catch (err) {
    req.log.error('Error listing orders: ' + err.message)
    res.status(500).json({ error: 'Failed to load orders' })
  }
}

async function getOrderById(req, res) {
  try {
    const order = await ordersService.getOrderByIdAdmin(req.params.id)
    res.json(order)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error fetching order: ' + err.message)
    res.status(500).json({ error: 'Failed to load order' })
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body
    if (!status || typeof status !== 'string') {
      return res.status(400).json({ error: 'Status is required' })
    }
    const order = await ordersService.updateOrderStatus(req.params.id, status)
    auditService.log(req.user?.id, 'UPDATE_STATUS', 'Order', req.params.id, { from: order.status, to: status }, req.ip).catch(() => {})
    res.json(order)
  } catch (err) {
    if (err.status === 400) {
      const body = { error: err.message }
      if (err.code) body.code = err.code
      return res.status(400).json(body)
    }
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error updating order status: ' + err.message)
    res.status(500).json({ error: 'Failed to update order status' })
  }
}

module.exports = { listOrders, getOrderById, updateOrderStatus }
