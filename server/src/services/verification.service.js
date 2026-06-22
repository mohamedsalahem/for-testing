const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')
const { createModuleLogger } = require('../utils/logger')

const log = createModuleLogger('verification')

async function sendVerificationEmail(user) {
  const token = crypto.randomBytes(32).toString('hex')
  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerificationToken: token },
  })

  const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?token=${token}`

  const emailService = require('./email.service')
  await emailService.sendEmail({
    to: user.email,
    subject: 'Verify your email - Family Spirit',
    html: `<p>Hi ${user.firstName || 'there'},</p><p>Please verify your email by clicking the link below:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>This link expires in 24 hours.</p>`,
  }).catch(e => log.error('[EMAIL] Failed to send verification:', e.message))
}

async function verifyEmail(token) {
  if (!token || typeof token !== 'string') {
    throw new AppError('Verification token is required', 400)
  }

  const user = await prisma.user.findUnique({ where: { emailVerificationToken: token } })
  if (!user) {
    throw new AppError('Invalid or expired verification token', 400)
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, emailVerificationToken: null },
  })

  return { message: 'Email verified successfully' }
}

module.exports = { sendVerificationEmail, verifyEmail }
