const prisma = require('../db/prisma')

async function getStats() {
  const [totalOrders, totalUsers, totalProducts, revenueAgg, recentOrders] = await Promise.all([
    prisma.order.count(),
    prisma.user.count({ where: { isGuest: false } }),
    prisma.product.count({ where: { isVisible: true } }),
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        OrderItem: { select: { id: true, productId: true, productName: true, quantity: true, unitPrice: true, totalPrice: true } },
        User: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    }),
  ])

  return {
    totalRevenue: revenueAgg._sum.total || 0,
    totalOrders,
    totalUsers,
    totalProducts,
    recentOrders,
  }
}

async function getOrdersByStatus() {
  const groups = await prisma.order.groupBy({
    by: ['status'],
    _count: true,
  })

  const result = {}
  for (const group of groups) {
    result[group.status] = group._count
  }

  return result
}

async function getTopProducts(limit = 10) {
  const topItems = await prisma.orderItem.groupBy({
    by: ['productId', 'productName'],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: limit,
  })

  return topItems.map(item => ({
    productId: item.productId,
    productName: item.productName,
    totalSold: item._sum.quantity || 0,
  }))
}

async function getUserGrowth() {
  const results = await prisma.$queryRaw`
    SELECT DATE_FORMAT(createdAt, '%Y-%m') as month, COUNT(*) as count
    FROM User
    WHERE isGuest = false
    GROUP BY month
    ORDER BY month ASC
  `
  return results.map(r => ({ month: r.month, count: Number(r.count) }))
}

module.exports = { getStats, getOrdersByStatus, getTopProducts, getUserGrowth }
