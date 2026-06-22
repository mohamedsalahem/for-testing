const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid-val')
})

describe('newsletter.service — subscribe', () => {
  const newsletterService = require('../../../src/services/newsletter.service')

  test('subscribes new email successfully', async () => {
    prisma.newsletter.findUnique.mockResolvedValue(null)
    prisma.newsletter.create.mockResolvedValue({ id: 'nl-1', email: 'test@example.com' })

    const result = await newsletterService.subscribe('test@example.com')

    expect(result.message).toBe('Successfully subscribed to newsletter')
    expect(prisma.newsletter.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ email: 'test@example.com' }),
      })
    )
  })

  test('normalizes email to lowercase', async () => {
    prisma.newsletter.findUnique.mockResolvedValue(null)
    prisma.newsletter.create.mockResolvedValue({ id: 'nl-1', email: 'Test@Example.com' })

    await newsletterService.subscribe('Test@Example.com')

    expect(prisma.newsletter.findUnique).toHaveBeenCalledWith({
      where: { email: 'test@example.com' },
    })
  })

  test('returns already subscribed message for duplicate email', async () => {
    prisma.newsletter.findUnique.mockResolvedValue({ id: 'nl-1', email: 'test@example.com' })

    const result = await newsletterService.subscribe('test@example.com')

    expect(result.message).toBe('Email is already subscribed')
    expect(prisma.newsletter.create).not.toHaveBeenCalled()
  })

  test('throws for invalid email', async () => {
    await expect(newsletterService.subscribe('')).rejects.toThrow('Valid email is required')
    await expect(newsletterService.subscribe(123)).rejects.toThrow('Valid email is required')
  })
})
