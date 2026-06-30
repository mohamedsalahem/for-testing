const prisma = require('../../db/prisma')
const ordersService = require('../../services/orders.service')
const auditService = require('../../services/audit.service')
const { orderToAdminDTO } = require('../dto/admin.dto')

async function list(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit) || 20))
    const { status, from, to } = req.query
    const skip = (page - 1) * limit

    const where = {}
    if (status) where.status = status
    if (from || to) {
      where.createdAt = {}
      if (from) where.createdAt.gte = new Date(from)
      if (to) where.createdAt.lte = new Date(to)
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where, skip, take: limit, orderBy: { createdAt: 'desc' },
        include: {
          User: { select: { id: true, email: true, firstName: true, lastName: true } },
          OrderItem: { select: { id: true, productId: true, productName: true, productImage: true, quantity: true, unitPrice: true, totalPrice: true } },
        },
      }),
      prisma.order.count({ where }),
    ])
    res.json({ orders: orders.map(orderToAdminDTO), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } })
  } catch (err) {
    req.log.error('Error listing orders: ' + err.message)
    res.status(500).json({ error: 'Failed to load orders' })
  }
}

async function getById(req, res) {
  try {
    const order = await ordersService.getOrderByIdAdmin(req.params.id)
    if (!order) return res.status(404).json({ error: 'Order not found' })
    res.json(orderToAdminDTO(order))
  } catch (err) {
    req.log.error('Error fetching order: ' + err.message)
    res.status(500).json({ error: 'Failed to load order' })
  }
}

async function updateStatus(req, res) {
  try {
    const { status } = req.body
    const order = await ordersService.updateOrderStatus(req.params.id, status)
    auditService.log(req.admin?.id, 'UPDATE_STATUS', 'Order', req.params.id, { status }, req.ip).catch(() => {})
    res.json(order)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error updating order status: ' + err.message)
    res.status(500).json({ error: 'Failed to update order status' })
  }
}

module.exports = { list, getById, updateStatus }
