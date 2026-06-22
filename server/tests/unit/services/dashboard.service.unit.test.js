const { mockCreatePrisma, mockOrder, mockProduct, mockOrderItem } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())

const prisma = require('../../../src/db/prisma')

beforeEach(() => {
  jest.clearAllMocks()
})

describe('dashboard.service — getStats', () => {
  const dashboardService = require('../../../src/services/dashboard.service')

  test('returns aggregated stats', async () => {
    prisma.order.count.mockResolvedValue(100)
    prisma.user.count.mockResolvedValue(50)
    prisma.product.count.mockResolvedValue(200)
    prisma.order.aggregate.mockResolvedValue({ _sum: { total: 15000 } })
    prisma.order.findMany.mockResolvedValue([mockOrder()])

    const result = await dashboardService.getStats()

    expect(result.totalOrders).toBe(100)
    expect(result.totalUsers).toBe(50)
    expect(result.totalProducts).toBe(200)
    expect(result.totalRevenue).toBe(15000)
    expect(result.recentOrders).toHaveLength(1)
  })

  test('returns zero revenue when no orders', async () => {
    prisma.order.count.mockResolvedValue(0)
    prisma.user.count.mockResolvedValue(0)
    prisma.product.count.mockResolvedValue(0)
    prisma.order.aggregate.mockResolvedValue({ _sum: { total: null } })
    prisma.order.findMany.mockResolvedValue([])

    const result = await dashboardService.getStats()

    expect(result.totalRevenue).toBe(0)
    expect(result.totalOrders).toBe(0)
  })

  test('only counts non-guest users', async () => {
    prisma.order.count.mockResolvedValue(0)
    prisma.user.count.mockResolvedValue(10)
    prisma.product.count.mockResolvedValue(0)
    prisma.order.aggregate.mockResolvedValue({ _sum: { total: null } })
    prisma.order.findMany.mockResolvedValue([])

    await dashboardService.getStats()

    expect(prisma.user.count).toHaveBeenCalledWith({ where: { isGuest: false } })
  })

  test('only counts visible products', async () => {
    prisma.order.count.mockResolvedValue(0)
    prisma.user.count.mockResolvedValue(10)
    prisma.product.count.mockResolvedValue(0)
    prisma.order.aggregate.mockResolvedValue({ _sum: { total: null } })
    prisma.order.findMany.mockResolvedValue([])

    await dashboardService.getStats()

    expect(prisma.product.count).toHaveBeenCalledWith({ where: { isVisible: true } })
  })
})

describe('dashboard.service — getOrdersByStatus', () => {
  const dashboardService = require('../../../src/services/dashboard.service')

  test('returns order counts grouped by status', async () => {
    prisma.order.groupBy.mockResolvedValue([
      { status: 'pending', _count: 10 },
      { status: 'confirmed', _count: 20 },
      { status: 'shipped', _count: 5 },
    ])

    const result = await dashboardService.getOrdersByStatus()

    expect(result).toEqual({ pending: 10, confirmed: 20, shipped: 5 })
  })

  test('returns empty object when no orders', async () => {
    prisma.order.groupBy.mockResolvedValue([])

    const result = await dashboardService.getOrdersByStatus()

    expect(result).toEqual({})
  })
})

describe('dashboard.service — getTopProducts', () => {
  const dashboardService = require('../../../src/services/dashboard.service')

  test('returns top products by quantity sold', async () => {
    prisma.orderItem.groupBy.mockResolvedValue([
      { productId: 'prod-1', productName: 'Product A', _sum: { quantity: 50 } },
      { productId: 'prod-2', productName: 'Product B', _sum: { quantity: 30 } },
    ])

    const result = await dashboardService.getTopProducts()

    expect(result).toHaveLength(2)
    expect(result[0].totalSold).toBe(50)
    expect(result[1].productId).toBe('prod-2')
  })

  test('respects custom limit', async () => {
    prisma.orderItem.groupBy.mockResolvedValue([{ productId: 'p1', productName: 'P1', _sum: { quantity: 10 } }])

    await dashboardService.getTopProducts(5)

    expect(prisma.orderItem.groupBy).toHaveBeenCalledWith(
      expect.objectContaining({ take: 5 })
    )
  })

  test('handles null quantity sum', async () => {
    prisma.orderItem.groupBy.mockResolvedValue([
      { productId: 'prod-1', productName: 'Product A', _sum: { quantity: null } },
    ])

    const result = await dashboardService.getTopProducts()

    expect(result[0].totalSold).toBe(0)
  })

  test('returns empty array when no order items', async () => {
    prisma.orderItem.groupBy.mockResolvedValue([])

    const result = await dashboardService.getTopProducts()

    expect(result).toEqual([])
  })
})

describe('dashboard.service — getUserGrowth', () => {
  const dashboardService = require('../../../src/services/dashboard.service')

  test('returns monthly user growth', async () => {
    prisma.user.findMany.mockResolvedValue([
      { createdAt: new Date('2024-01-15') },
      { createdAt: new Date('2024-01-20') },
      { createdAt: new Date('2024-02-10') },
    ])

    const result = await dashboardService.getUserGrowth()

    expect(result).toEqual([
      { month: '2024-01', count: 2 },
      { month: '2024-02', count: 1 },
    ])
  })

  test('returns empty array when no non-guest users', async () => {
    prisma.user.findMany.mockResolvedValue([])

    const result = await dashboardService.getUserGrowth()

    expect(result).toEqual([])
  })

  test('only queries non-guest users ordered by creation', async () => {
    prisma.user.findMany.mockResolvedValue([])

    await dashboardService.getUserGrowth()

    expect(prisma.user.findMany).toHaveBeenCalledWith({
      where: { isGuest: false },
      orderBy: { createdAt: 'asc' },
      select: { createdAt: true },
    })
  })
})
