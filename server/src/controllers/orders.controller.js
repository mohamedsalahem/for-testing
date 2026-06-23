const ordersService = require('../services/orders.service')
const { orderToDTO, orderListToDTO } = require('../dto/order.dto')

async function list(req, res) {
  try {
    const { page, limit, status, from, to } = req.query
    const result = await ordersService.getOrders(req.user.id, { page, limit, status, from, to })
    res.json(orderListToDTO(result.orders, result.pagination))
  } catch (err) {
    req.log.error('Error fetching orders: ' + err.message)
    res.status(500).json({ error: 'Failed to load orders' })
  }
}

async function getById(req, res) {
  try {
    const order = await ordersService.getOrderById(req.user.id, req.params.id)
    res.json(orderToDTO(order))
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error fetching order: ' + err.message)
    res.status(500).json({ error: 'Failed to load order' })
  }
}

module.exports = { list, getById }
