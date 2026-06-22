const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockGiftCard } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())

const prisma = require('../../../src/db/prisma')

beforeEach(() => {
  jest.clearAllMocks()
})

describe('giftcard.service — validateGiftCard', () => {
  const giftcardService = require('../../../src/services/giftcard.service')

  test('validates active gift card successfully', async () => {
    prisma.giftCard.findUnique.mockResolvedValue(mockGiftCard())

    const result = await giftcardService.validateGiftCard('GIFT-1234')

    expect(result.code).toBe('GIFT-1234')
    expect(result.balance).toBe(50.00)
  })

  test('trims code before lookup', async () => {
    prisma.giftCard.findUnique.mockResolvedValue(mockGiftCard())

    await giftcardService.validateGiftCard('  GIFT-1234  ')

    expect(prisma.giftCard.findUnique).toHaveBeenCalledWith({ where: { code: 'GIFT-1234' } })
  })

  test('throws for nonexistent gift card', async () => {
    prisma.giftCard.findUnique.mockResolvedValue(null)

    await expect(giftcardService.validateGiftCard('INVALID'))
      .rejects.toThrow('Invalid gift card code')
  })

  test('throws for redeemed gift card', async () => {
    prisma.giftCard.findUnique.mockResolvedValue(mockGiftCard({ isRedeemed: true }))

    await expect(giftcardService.validateGiftCard('GIFT-1234'))
      .rejects.toThrow('Gift card has already been redeemed')
  })

  test('throws for expired gift card', async () => {
    prisma.giftCard.findUnique.mockResolvedValue(mockGiftCard({ expiresAt: new Date('2020-01-01') }))

    await expect(giftcardService.validateGiftCard('GIFT-1234'))
      .rejects.toThrow('Gift card has expired')
  })

  test('throws for gift card with no balance', async () => {
    prisma.giftCard.findUnique.mockResolvedValue(mockGiftCard({ balance: 0 }))

    await expect(giftcardService.validateGiftCard('GIFT-1234'))
      .rejects.toThrow('Gift card has no remaining balance')
  })

  test('throws when code is empty', async () => {
    await expect(giftcardService.validateGiftCard(''))
      .rejects.toThrow('Gift card code is required')
  })

  test('throws when code is not a string', async () => {
    await expect(giftcardService.validateGiftCard(123))
      .rejects.toThrow('Gift card code is required')
  })
})
