const { mockCreatePrisma, mockUser, mockOrder, mockNotification } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid')
})

describe('notification.service — sendOrderConfirmation', () => {
  const notificationService = require('../../../src/services/notification.service')

  test('creates order confirmation notification', async () => {
    const user = mockUser()
    const order = mockOrder()
    prisma.notification.create.mockResolvedValue(mockNotification())

    const result = await notificationService.sendOrderConfirmation(user, order)

    expect(prisma.notification.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: user.id,
        type: 'order_confirmation',
        title: 'Order Confirmed',
        orderId: order.id,
      }),
    })
    expect(result.id).toBe('notif-test-001')
  })
})

describe('notification.service — sendOrderConfirmationWithTx', () => {
  const notificationService = require('../../../src/services/notification.service')

  test('creates notification within a transaction', async () => {
    const user = mockUser()
    const order = mockOrder()
    const tx = { notification: { create: jest.fn().mockResolvedValue(mockNotification()) } }

    const result = await notificationService.sendOrderConfirmationWithTx(tx, user, order)

    expect(tx.notification.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: user.id,
        type: 'order_confirmation',
        title: 'Order Confirmed',
        orderId: order.id,
      }),
    })
    expect(result.id).toBe('notif-test-001')
  })
})

describe('notification.service — sendOrderStatusUpdate', () => {
  const notificationService = require('../../../src/services/notification.service')

  test('creates order status update notification', async () => {
    const user = mockUser()
    const order = mockOrder({ status: 'shipped' })
    prisma.notification.create.mockResolvedValue(mockNotification({ type: 'order_status_update', title: 'Order Status Updated' }))

    const result = await notificationService.sendOrderStatusUpdate(user, order)

    expect(prisma.notification.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: user.id,
        type: 'order_status_update',
        title: 'Order Status Updated',
        message: expect.stringContaining('shipped'),
        orderId: order.id,
      }),
    })
    expect(result.id).toBe('notif-test-001')
  })
})
