const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

async function subscribe(email) {
  if (!email || typeof email !== 'string') {
    throw new AppError('Valid email is required', 400)
  }

  const existing = await prisma.newsletter.findUnique({ where: { email: email.toLowerCase().trim() } })
  if (existing) {
    return { message: 'Email is already subscribed' }
  }

  await prisma.newsletter.create({
    data: {
      id: `nl-${crypto.randomUUID().slice(0, 8)}`,
      email: email.toLowerCase().trim(),
    },
  })

  return { message: 'Successfully subscribed to newsletter' }
}

module.exports = { subscribe }
