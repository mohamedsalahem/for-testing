const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockOrder, mockUser } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('../../../src/services/email.service', () => ({ sendEmail: jest.fn().mockResolvedValue({}) }))

const prisma = require('../../../src/db/prisma')

beforeEach(() => {
  jest.clearAllMocks()
})

describe('orders.service — getOrders', () => {
  const ordersService = require('../../../src/services/orders.service')

  test('returns orders for user with pagination', async () => {
    prisma.order.findMany.mockResolvedValue([mockOrder()])
    prisma.order.count.mockResolvedValue(1)

    const result = await ordersService.getOrders('user-123')

    expect(result.orders).toHaveLength(1)
    expect(result.pagination.total).toBe(1)
    expect(result.pagination.page).toBe(1)
    expect(result.pagination.limit).toBe(10)
  })

  test('filters by status', async () => {
    prisma.order.findMany.mockResolvedValue([mockOrder({ status: 'pending' })])
    prisma.order.count.mockResolvedValue(1)

    const result = await ordersService.getOrders('user-123', { status: 'pending' })

    expect(result.orders).toHaveLength(1)
    expect(prisma.order.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: 'pending' }),
      })
    )
  })

  test('filters by date range', async () => {
    prisma.order.findMany.mockResolvedValue([])
    prisma.order.count.mockResolvedValue(0)

    await ordersService.getOrders('user-123', { from: '2024-01-01', to: '2024-12-31' })

    expect(prisma.order.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          createdAt: expect.objectContaining({
            gte: expect.any(Date),
            lte: expect.any(Date),
          }),
        }),
      })
    )
  })

  test('handles empty orders', async () => {
    prisma.order.findMany.mockResolvedValue([])
    prisma.order.count.mockResolvedValue(0)

    const result = await ordersService.getOrders('user-123')

    expect(result.orders).toHaveLength(0)
    expect(result.pagination.totalPages).toBe(0)
  })
})

describe('orders.service — getOrderById', () => {
  const ordersService = require('../../../src/services/orders.service')

  test('returns order by id for the owner', async () => {
    prisma.order.findFirst.mockResolvedValue(mockOrder())

    const result = await ordersService.getOrderById('user-123', 'order-123')

    expect(result.id).toBe('order-123')
  })

  test('throws when order not found', async () => {
    prisma.order.findFirst.mockResolvedValue(null)

    await expect(ordersService.getOrderById('user-123', 'nonexistent'))
      .rejects.toThrow('Order not found')
  })

  test('throws when order belongs to another user', async () => {
    prisma.order.findFirst.mockResolvedValue(null)

    await expect(ordersService.getOrderById('other-user', 'order-123'))
      .rejects.toThrow('Order not found')
  })
})

describe('orders.service — getAllOrders', () => {
  const ordersService = require('../../../src/services/orders.service')

  test('returns all orders with pagination', async () => {
    prisma.order.findMany.mockResolvedValue([mockOrder(), mockOrder({ id: 'order-456' })])
    prisma.order.count.mockResolvedValue(2)

    const result = await ordersService.getAllOrders({ page: 1, limit: 50 })

    expect(result.orders).toHaveLength(2)
    expect(result.pagination.total).toBe(2)
  })
})

describe('orders.service — getOrderByIdAdmin', () => {
  const ordersService = require('../../../src/services/orders.service')

  test('returns order with user info', async () => {
    prisma.order.findUnique.mockResolvedValue(mockOrder())

    const result = await ordersService.getOrderByIdAdmin('order-123')

    expect(result.id).toBe('order-123')
    expect(result.User).toBeDefined()
  })

  test('throws when order not found', async () => {
    prisma.order.findUnique.mockResolvedValue(null)

    await expect(ordersService.getOrderByIdAdmin('nonexistent'))
      .rejects.toThrow('Order not found')
  })
})

describe('orders.service — updateOrderStatus', () => {
  const ordersService = require('../../../src/services/orders.service')

  function mockTx(cancelledOrder) {
    prisma.$transaction.mockImplementation((cb) => {
      const tx = {
        product: { update: jest.fn().mockResolvedValue({}) },
        order: { update: jest.fn().mockResolvedValue(cancelledOrder || { id: 'order-123', status: 'confirmed' }) },
      }
      return Promise.resolve(cb(tx))
    })
  }

  test('transitions status pending -> confirmed', async () => {
    const order = mockOrder({ status: 'pending', User: mockUser() })
    prisma.order.findUnique.mockResolvedValue(order)
    mockTx()

    const result = await ordersService.updateOrderStatus('order-123', 'confirmed')

    expect(result.status).toBe('confirmed')
  })

  test('transitions status pending -> cancelled', async () => {
    const order = mockOrder({ status: 'pending', User: mockUser() })
    const cancelledOrder = { ...order, status: 'cancelled' }
    prisma.order.findUnique.mockResolvedValue(order)
    mockTx(cancelledOrder)

    const result = await ordersService.updateOrderStatus('order-123', 'cancelled')

    expect(result.status).toBe('cancelled')
  })

  test('rejects invalid status value', async () => {
    prisma.order.findUnique.mockResolvedValue(mockOrder())

    await expect(ordersService.updateOrderStatus('order-123', 'invalid_status'))
      .rejects.toThrow('Invalid status')
  })

  test('rejects invalid transition shipped -> pending', async () => {
    const order = mockOrder({ status: 'shipped', User: mockUser() })
    prisma.order.findUnique.mockResolvedValue(order)

    await expect(ordersService.updateOrderStatus('order-123', 'pending'))
      .rejects.toThrow('Invalid order status transition')
  })

  test('rejects cancelling after shipped', async () => {
    const order = mockOrder({ status: 'shipped', User: mockUser() })
    prisma.order.findUnique.mockResolvedValue(order)

    await expect(ordersService.updateOrderStatus('order-123', 'cancelled'))
      .rejects.toThrow('Invalid order status transition')
  })

  test('rejects delivered -> any status', async () => {
    const order = mockOrder({ status: 'delivered', User: mockUser() })
    prisma.order.findUnique.mockResolvedValue(order)

    await expect(ordersService.updateOrderStatus('order-123', 'shipped'))
      .rejects.toThrow('Invalid order status transition')
  })

  test('throws when order not found', async () => {
    prisma.order.findUnique.mockResolvedValue(null)

    await expect(ordersService.updateOrderStatus('nonexistent', 'confirmed'))
      .rejects.toThrow('Order not found')
  })
})
