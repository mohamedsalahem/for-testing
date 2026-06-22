const prisma = require('../db/prisma')
const crypto = require('crypto')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('../middleware/auth')
const { AppError } = require('../utils/AppError')
const { createModuleLogger } = require('../utils/logger')

const log = createModuleLogger('auth')

const SALT_ROUNDS = 10
const ACCESS_EXPIRY = '15m'
const REFRESH_EXPIRY_DAYS = 7
const MAX_LOGIN_ATTEMPTS = 5
const LOCKOUT_DURATION_MINUTES = 15

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: ACCESS_EXPIRY }
  )
}

async function generateRefreshToken(userId) {
  const id = `rt-${crypto.randomUUID().slice(0, 12)}`
  const token = `ref-${crypto.randomUUID().slice(0, 24)}-${Date.now()}`
  const expiresAt = new Date(Date.now() + REFRESH_EXPIRY_DAYS * 24 * 60 * 60 * 1000)

  await prisma.refreshToken.create({
    data: { id, token, userId, expiresAt },
  })

  return token
}

async function register({ email, password, firstName, lastName, gender, address, surname, firstname, address1 }, guestId) {
  if (!email || !EMAIL_RE.test(email)) {
    throw new AppError('Valid email is required', 400)
  }
  if (!password || password.length < 8) {
    throw new AppError('Password must be at least 8 characters', 400)
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    throw new AppError('Email already registered', 409)
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)

  const user = await prisma.user.create({
    data: {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      email,
      password: hashedPassword,
      role: 'customer',
      firstName: firstName || firstname || null,
      lastName: lastName || surname || null,
      gender: gender || null,
      address: address || address1 || null,
    },
  })

  if (guestId) {
    const cartService = require('./cart.service')
    await cartService.mergeGuestCart(user.id, guestId)
  }

  const accessToken = generateAccessToken(user)
  const refreshToken = await generateRefreshToken(user.id)

  const verificationService = require('./verification.service')
  verificationService.sendVerificationEmail(user).catch(() => {})

  return { token: accessToken, refreshToken, user }
}

async function login(email, password, guestId) {
  if (!email || !password) {
    throw new AppError('Email and password are required', 400)
  }
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.password) {
    throw new AppError('Invalid email or password', 401)
  }

  if (user.lockUntil && user.lockUntil > new Date()) {
    const remaining = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000)
    throw new AppError(`Account locked. Try again in ${remaining} minute(s).`, 429)
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    const attempts = (user.loginAttempts || 0) + 1
    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          loginAttempts: attempts,
          lockUntil: new Date(Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000),
        },
      })
      throw new AppError(`Account locked for ${LOCKOUT_DURATION_MINUTES} minutes due to too many failed attempts.`, 429)
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { loginAttempts: attempts },
    })
    throw new AppError('Invalid email or password', 401)
  }

  if (user.loginAttempts > 0 || user.lockUntil) {
    await prisma.user.update({
      where: { id: user.id },
      data: { loginAttempts: 0, lockUntil: null },
    })
  }

  if (guestId) {
    const cartService = require('./cart.service')
    await cartService.mergeGuestCart(user.id, guestId)
  }

  const accessToken = generateAccessToken(user)
  const refreshToken = await generateRefreshToken(user.id)

  return { token: accessToken, refreshToken, user }
}

async function googleLogin(googleToken, guestId) {
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${googleToken}`)
  if (!response.ok) {
    throw new AppError('Invalid Google token', 401)
  }

  const payload = await response.json()

  const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID
  if (GOOGLE_CLIENT_ID && payload.aud !== GOOGLE_CLIENT_ID) {
    throw new AppError('Invalid token audience', 401)
  }

  const { sub: googleId, email, given_name, family_name } = payload
  if (!email) {
    throw new AppError('Google account must have an email', 400)
  }

  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId }, { email }] },
  })

  if (user) {
    if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId },
      })
    }
  } else {
    user = await prisma.user.create({
      data: {
        id: `user-${crypto.randomUUID().slice(0, 8)}`,
        email,
        googleId,
        role: 'customer',
        firstName: given_name || null,
        lastName: family_name || null,
      },
    })
  }

  if (guestId) {
    const cartService = require('./cart.service')
    await cartService.mergeGuestCart(user.id, guestId)
  }

  const accessToken = generateAccessToken(user)
  const refreshToken = await generateRefreshToken(user.id)

  return { token: accessToken, refreshToken, user }
}

async function refreshTokens(refreshTokenValue) {
  if (!refreshTokenValue || typeof refreshTokenValue !== 'string') {
    throw new AppError('Refresh token is required', 400)
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { token: refreshTokenValue },
    include: { User: true },
  })

  if (!stored) {
    throw new AppError('Invalid refresh token', 401)
  }

  if (stored.expiresAt < new Date()) {
    await prisma.refreshToken.delete({ where: { id: stored.id } })
    throw new AppError('Refresh token has expired', 401)
  }

  const user = stored.User
  if (!user) {
    throw new AppError('User not found', 404)
  }

  await prisma.refreshToken.delete({ where: { id: stored.id } })

  const newAccessToken = generateAccessToken(user)
  const newRefreshToken = await generateRefreshToken(user.id)

  return { token: newAccessToken, refreshToken: newRefreshToken }
}

async function logout(userId, refreshTokenValue) {
  if (refreshTokenValue) {
    await prisma.refreshToken.deleteMany({
      where: { token: refreshTokenValue, userId },
    })
  } else {
    await prisma.refreshToken.deleteMany({
      where: { userId },
    })
  }
  return { message: 'Logged out' }
}

async function getProfile(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) {
    throw new AppError('User not found', 404)
  }
  return user
}

async function updateProfile(userId, data) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      firstName: data.firstName ?? undefined,
      lastName: data.lastName ?? undefined,
      gender: data.gender ?? undefined,
      address: data.address ?? undefined,
    },
  })
  return user
}

const RESET_TOKEN_EXPIRY_HOURS = 1

async function requestPasswordReset(email) {
  if (!email || typeof email !== 'string') {
    throw new AppError('Email is required', 400)
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    return { message: 'If the email exists, a reset link has been sent' }
  }

  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null, expiresAt: { gte: new Date() } },
    data: { expiresAt: new Date(0) },
  })

  const id = `prt-${crypto.randomUUID().slice(0, 12)}`
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000)

  await prisma.passwordResetToken.create({
    data: { id, token, userId: user.id, expiresAt },
  })

  const emailService = require('./email.service')
  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`
  await emailService.sendEmail({
    to: user.email,
    subject: 'Password Reset Request - Family Spirit',
    html: `<p>You requested a password reset.</p><p>Click <a href="${resetUrl}">here</a> to reset your password.</p><p>This link expires in ${RESET_TOKEN_EXPIRY_HOURS} hour(s).</p><p>If you did not request this, please ignore this email.</p>`,
  }).catch(e => log.error('[EMAIL] Failed to send password reset:', e.message))

  return { message: 'If the email exists, a reset link has been sent' }
}

async function resetPassword(token, newPassword) {
  if (!token || typeof token !== 'string') {
    throw new AppError('Reset token is required', 400)
  }
  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
    throw new AppError('Password must be at least 8 characters', 400)
  }

  const stored = await prisma.passwordResetToken.findUnique({
    where: { token },
    include: { User: true },
  })

  if (!stored) {
    throw new AppError('Invalid or expired reset token', 400)
  }
  if (stored.usedAt) {
    throw new AppError('Reset token has already been used', 400)
  }
  if (stored.expiresAt < new Date()) {
    throw new AppError('Reset token has expired', 400)
  }

  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS)

  await prisma.$transaction([
    prisma.user.update({
      where: { id: stored.userId },
      data: { password: hashedPassword },
    }),
    prisma.passwordResetToken.update({
      where: { id: stored.id },
      data: { usedAt: new Date() },
    }),
  ])

  return { message: 'Password has been reset successfully' }
}

module.exports = { register, login, googleLogin, refreshTokens, logout, getProfile, updateProfile, requestPasswordReset, resetPassword }
