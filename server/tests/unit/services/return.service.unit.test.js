const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockOrder, mockReturnRequest } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid-val')
})

describe('return.service — requestReturn', () => {
  const returnService = require('../../../src/services/return.service')

  test('creates return request for delivered order', async () => {
    prisma.order.findFirst.mockResolvedValue(mockOrder({ status: 'delivered' }))
    prisma.returnRequest.findFirst.mockResolvedValue(null)
    prisma.returnRequest.create.mockResolvedValue(mockReturnRequest())

    const result = await returnService.requestReturn('user-123', 'order-123', 'Item is damaged')

    expect(result.status).toBe('pending')
    expect(result.reason).toBe('Item arrived damaged')
    expect(prisma.returnRequest.create).toHaveBeenCalled()
  })

  test('throws when order not found', async () => {
    prisma.order.findFirst.mockResolvedValue(null)

    await expect(returnService.requestReturn('user-123', 'nonexistent', 'Damaged'))
      .rejects.toThrow('Order not found')
  })

  test('throws when order is not delivered', async () => {
    prisma.order.findFirst.mockResolvedValue(mockOrder({ status: 'pending' }))

    await expect(returnService.requestReturn('user-123', 'order-123', 'Damaged'))
      .rejects.toThrow('Only delivered orders can be returned')
  })

  test('throws when return already requested', async () => {
    prisma.order.findFirst.mockResolvedValue(mockOrder({ status: 'delivered' }))
    prisma.returnRequest.findFirst.mockResolvedValue(mockReturnRequest({ status: 'pending' }))

    await expect(returnService.requestReturn('user-123', 'order-123', 'Damaged'))
      .rejects.toThrow('A return request already exists')
  })

  test('throws when approved return already exists', async () => {
    prisma.order.findFirst.mockResolvedValue(mockOrder({ status: 'delivered' }))
    prisma.returnRequest.findFirst.mockResolvedValue(mockReturnRequest({ status: 'approved' }))

    await expect(returnService.requestReturn('user-123', 'order-123', 'Damaged'))
      .rejects.toThrow('A return request already exists')
  })
})

describe('return.service — getReturnStatus', () => {
  const returnService = require('../../../src/services/return.service')

  test('returns return status when request exists', async () => {
    prisma.order.findFirst.mockResolvedValue(mockOrder())
    prisma.returnRequest.findFirst.mockResolvedValue(mockReturnRequest())

    const result = await returnService.getReturnStatus('user-123', 'order-123')

    expect(result.hasReturnRequest).toBe(true)
    expect(result.status).toBe('pending')
    expect(result.reason).toMatch(/damaged/i)
  })

  test('returns no-request response when no return found', async () => {
    prisma.order.findFirst.mockResolvedValue(mockOrder())
    prisma.returnRequest.findFirst.mockResolvedValue(null)

    const result = await returnService.getReturnStatus('user-123', 'order-123')

    expect(result.hasReturnRequest).toBe(false)
  })

  test('throws when order not found', async () => {
    prisma.order.findFirst.mockResolvedValue(null)

    await expect(returnService.getReturnStatus('user-123', 'nonexistent'))
      .rejects.toThrow('Order not found')
  })
})
