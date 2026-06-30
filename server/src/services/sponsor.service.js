const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

async function submitSponsor({ senderName, senderEmail, friendEmail }) {
  if (!senderName || typeof senderName !== 'string' || senderName.trim().length < 1) {
    throw new AppError('Your name is required', 400)
  }
  if (!friendEmail || typeof friendEmail !== 'string' || !friendEmail.includes('@')) {
    throw new AppError('A valid friend email is required', 400)
  }

  const sponsor = await prisma.sponsor.create({
    data: {
      id: `sp-${crypto.randomUUID().slice(0, 12)}`,
      senderName: senderName.trim(),
      senderEmail: senderEmail ? senderEmail.trim() : null,
      friendEmail: friendEmail.trim(),
    },
  })

  return { message: 'Your invitation has been sent! Thank you for spreading the word.', sponsor }
}

module.exports = { submitSponsor }
