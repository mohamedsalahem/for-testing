const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockAddress } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid')
})

describe('address.service — getAddresses', () => {
  const addressService = require('../../../src/services/address.service')

  test('returns addresses for user sorted by isDefault desc', async () => {
    const addresses = [mockAddress({ isDefault: true }), mockAddress({ id: 'addr-2', isDefault: false })]
    prisma.address.findMany.mockResolvedValue(addresses)

    const result = await addressService.getAddresses('user-123')

    expect(result).toHaveLength(2)
    expect(prisma.address.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-123' },
      orderBy: { isDefault: 'desc' },
    })
  })

  test('returns empty array when no addresses', async () => {
    prisma.address.findMany.mockResolvedValue([])

    const result = await addressService.getAddresses('user-empty')

    expect(result).toEqual([])
  })
})

describe('address.service — createAddress', () => {
  const addressService = require('../../../src/services/address.service')

  test('creates address successfully', async () => {
    const data = { fullName: 'John Doe', city: 'NYC', street: '123 Main St', phone: '+111111' }
    prisma.address.create.mockResolvedValue(mockAddress())

    const result = await addressService.createAddress('user-123', data)

    expect(result.id).toBe('addr-test-001')
    expect(prisma.address.create).toHaveBeenCalled()
  })

  test('creates address with isDefault clears other defaults', async () => {
    const data = { fullName: 'Jane Doe', city: 'LA', street: '456 Oak Ave', phone: '+122222', isDefault: true }
    prisma.address.updateMany.mockResolvedValue({ count: 1 })
    prisma.address.create.mockResolvedValue(mockAddress({ fullName: 'Jane Doe', isDefault: true }))

    const result = await addressService.createAddress('user-123', data)

    expect(prisma.address.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-123', isDefault: true },
      data: { isDefault: false },
    })
    expect(result.isDefault).toBe(true)
  })

  test('throws when required fields are missing', async () => {
    await expect(addressService.createAddress('user-123', { fullName: 'John' }))
      .rejects.toThrow('fullName, city, street, and phone are required')
  })

  test('throws when data is empty', async () => {
    await expect(addressService.createAddress('user-123', {}))
      .rejects.toThrow('fullName, city, street, and phone are required')
  })
})

describe('address.service — updateAddress', () => {
  const addressService = require('../../../src/services/address.service')

  test('updates address successfully', async () => {
    prisma.address.findFirst.mockResolvedValue(mockAddress())
    prisma.address.update.mockResolvedValue(mockAddress({ city: 'Chicago' }))

    const result = await addressService.updateAddress('user-123', 'addr-test-001', { city: 'Chicago' })

    expect(result.city).toBe('Chicago')
  })

  test('updates address and clears other defaults when setting isDefault', async () => {
    prisma.address.findFirst.mockResolvedValue(mockAddress())
    prisma.address.updateMany.mockResolvedValue({ count: 1 })
    prisma.address.update.mockResolvedValue(mockAddress({ isDefault: true }))

    const result = await addressService.updateAddress('user-123', 'addr-test-001', { isDefault: true })

    expect(prisma.address.updateMany).toHaveBeenCalled()
    expect(result.isDefault).toBe(true)
  })

  test('throws when address not found', async () => {
    prisma.address.findFirst.mockResolvedValue(null)

    await expect(addressService.updateAddress('user-123', 'nonexistent', { city: 'Chicago' }))
      .rejects.toThrow('Address not found')
  })
})

describe('address.service — deleteAddress', () => {
  const addressService = require('../../../src/services/address.service')

  test('deletes address successfully', async () => {
    prisma.address.findFirst.mockResolvedValue(mockAddress())

    const result = await addressService.deleteAddress('user-123', 'addr-test-001')

    expect(result.message).toBe('Address deleted')
    expect(prisma.address.delete).toHaveBeenCalledWith({ where: { id: 'addr-test-001' } })
  })

  test('throws when address not found', async () => {
    prisma.address.findFirst.mockResolvedValue(null)

    await expect(addressService.deleteAddress('user-123', 'nonexistent'))
      .rejects.toThrow('Address not found')
  })
})
