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
        OrderItem: true,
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
  const users = await prisma.user.findMany({
    where: { isGuest: false },
    orderBy: { createdAt: 'asc' },
    select: { createdAt: true },
  })

  const monthly = {}
  for (const user of users) {
    const key = user.createdAt.toISOString().slice(0, 7)
    monthly[key] = (monthly[key] || 0) + 1
  }

  return Object.entries(monthly).map(([month, count]) => ({ month, count }))
}

module.exports = { getStats, getOrdersByStatus, getTopProducts, getUserGrowth }
