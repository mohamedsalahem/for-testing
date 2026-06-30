const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

async function validateGiftCard(code) {
  if (!code || typeof code !== 'string') {
    throw new AppError('Gift card code is required', 400)
  }

  const card = await prisma.giftCard.findUnique({ where: { code: code.trim() } })
  if (!card) {
    throw new AppError('Invalid gift card code', 404)
  }
  if (card.isRedeemed) {
    throw new AppError('Gift card has already been redeemed', 400)
  }
  if (card.expiresAt && new Date(card.expiresAt) < new Date()) {
    throw new AppError('Gift card has expired', 400)
  }
  if (card.balance <= 0) {
    throw new AppError('Gift card has no remaining balance', 400)
  }

  return { code: card.code, balance: card.balance }
}

const DENOMINATIONS = [30, 50, 75, 100, 150]

function getDenominations() {
  return DENOMINATIONS
}

module.exports = { validateGiftCard, getDenominations }
