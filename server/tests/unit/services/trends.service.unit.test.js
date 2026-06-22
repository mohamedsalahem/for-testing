const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockTrend } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())

const prisma = require('../../../src/db/prisma')

beforeEach(() => {
  jest.clearAllMocks()
})

describe('trends.service — getAll', () => {
  const trendsService = require('../../../src/services/trends.service')

  test('returns trends ordered by creation desc', async () => {
    prisma.trend.findMany.mockResolvedValue([mockTrend({ createdAt: new Date('2024-02-01') }), mockTrend({ id: 'trend-2', createdAt: new Date('2024-01-01') })])

    const result = await trendsService.getAll()

    expect(result).toHaveLength(2)
    expect(prisma.trend.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
    })
  })

  test('returns empty array when no trends', async () => {
    prisma.trend.findMany.mockResolvedValue([])

    const result = await trendsService.getAll()

    expect(result).toEqual([])
  })
})

describe('trends.service — getById', () => {
  const trendsService = require('../../../src/services/trends.service')

  test('returns trend by id', async () => {
    prisma.trend.findUnique.mockResolvedValue(mockTrend())

    const result = await trendsService.getById('trend-123')

    expect(result.id).toBe('trend-123')
    expect(prisma.trend.findUnique).toHaveBeenCalledWith({ where: { id: 'trend-123' } })
  })

  test('throws when trend not found', async () => {
    prisma.trend.findUnique.mockResolvedValue(null)

    await expect(trendsService.getById('nonexistent'))
      .rejects.toThrow('Trend not found')
  })
})
