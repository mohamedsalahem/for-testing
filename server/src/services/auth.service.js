const prisma = require('../db/prisma')
const crypto = require('crypto')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { OAuth2Client } = require('google-auth-library')
const JWT_SECRET = process.env.JWT_SECRET
const { AppError } = require('../utils/AppError')
const { createModuleLogger } = require('../utils/logger')

const log = createModuleLogger('auth')

const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS || '10', 10)
const ACCESS_EXPIRY = process.env.ACCESS_TOKEN_EXPIRES || '15m'
const REFRESH_EXPIRY_DAYS = parseInt(process.env.REFRESH_TOKEN_EXPIRES_DAYS || '7', 10)
const REFRESH_GRACE_PERIOD_MS = parseInt(process.env.REFRESH_GRACE_PERIOD_MS || '30000', 10)
const MAX_LOGIN_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5', 10)
const LOCKOUT_DURATION_MINUTES = parseInt(process.env.LOCKOUT_DURATION_MINUTES || '15', 10)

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

async function lookupRefreshToken(refreshTokenValue) {
  if (!refreshTokenValue || typeof refreshTokenValue !== 'string') {
    throw new AppError('Refresh token is required', 400)
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { token: refreshTokenValue },
    include: { User: { select: { id: true, email: true, role: true } } },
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

  if (stored.usedAt) {
    const elapsed = Date.now() - stored.usedAt.getTime()
    if (elapsed > REFRESH_GRACE_PERIOD_MS) {
      await prisma.refreshToken.delete({ where: { id: stored.id } })
      throw new AppError('Refresh token has expired', 401)
    }
  }

  return user
}

const SECURITY_QUESTIONS = [
  'What was the name of your first pet?',
  'What city were you born in?',
  'What was your childhood nickname?',
  'What was the name of your elementary school?',
  'What is your favorite movie?',
  'What was the make and model of your first car?',
  'What is the name of your favorite book?',
  'What was your mother\'s maiden name?',
]

function isSecurityQuestion(value) {
  return SECURITY_QUESTIONS.includes(value)
}

function normalizeAnswer(answer) {
  return answer.trim().toLowerCase().replace(/\s+/g, ' ')
}

async function register({ email, password, firstName, lastName, gender, address, surname, firstname, address1, securityQuestion, securityAnswer }, guestId) {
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
      securityQuestion: securityQuestion && isSecurityQuestion(securityQuestion) ? securityQuestion : null,
      securityAnswerHash: securityAnswer ? await bcrypt.hash(normalizeAnswer(securityAnswer), SALT_ROUNDS) : null,
    },
    select: {
      id: true, email: true, firstName: true, lastName: true,
      gender: true, address: true, role: true, createdAt: true,
    },
  })

  if (guestId) {
    const cartService = require('./cart.service')
    await cartService.mergeGuestCart(user.id, guestId)
  }

  const accessToken = generateAccessToken(user)
  const refreshToken = await generateRefreshToken(user.id)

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
  const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID
  if (!GOOGLE_CLIENT_ID) {
    throw new AppError('Google sign-in is not configured on this server', 501)
  }

  let payload
  try {
    const client = new OAuth2Client(GOOGLE_CLIENT_ID)
    const ticket = await client.verifyIdToken({
      idToken: googleToken,
      audience: GOOGLE_CLIENT_ID,
    })
    payload = ticket.getPayload()
  } catch (err) {
    throw new AppError('Invalid Google token', 401)
  }

  if (!payload) {
    throw new AppError('Invalid Google token', 401)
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
    include: { User: { select: { id: true, email: true, role: true } } },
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

  if (stored.usedAt) {
    const elapsed = Date.now() - stored.usedAt.getTime()
    if (elapsed > REFRESH_GRACE_PERIOD_MS) {
      await prisma.refreshToken.delete({ where: { id: stored.id } })
      throw new AppError('Refresh token has expired', 401)
    }

    await prisma.refreshToken.delete({ where: { id: stored.id } })
  } else {
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { usedAt: new Date() },
    })
  }

  const newAccessToken = generateAccessToken(user)
  const newRefreshToken = await generateRefreshToken(user.id)

  return { token: newAccessToken, refreshToken: newRefreshToken, user: { id: user.id, email: user.email, role: user.role } }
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
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, email: true, firstName: true, lastName: true,
      gender: true, address: true, role: true, isGuest: true,
      googleId: true, securityQuestion: true,
      createdAt: true, updatedAt: true,
    },
  })
  if (!user) {
    throw new AppError('User not found', 404)
  }
  return user
}

async function updateProfile(userId, data) {
  const updateData = {
    firstName: data.firstName ?? undefined,
    lastName: data.lastName ?? undefined,
    gender: data.gender ?? undefined,
    address: data.address ?? undefined,
  }

  if (data.securityQuestion && isSecurityQuestion(data.securityQuestion)) {
    updateData.securityQuestion = data.securityQuestion
  }
  if (data.securityAnswer) {
    updateData.securityAnswerHash = await bcrypt.hash(normalizeAnswer(data.securityAnswer), SALT_ROUNDS)
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true, email: true, firstName: true, lastName: true,
      gender: true, address: true, role: true, securityQuestion: true,
      createdAt: true, updatedAt: true,
    },
  })

  const notificationService = require('./notification.service')
  notificationService.create({
    userId,
    type: 'ACCOUNT',
    title: 'Profile Updated',
    message: 'Your account profile has been updated successfully.',
    entityType: 'user',
    entityId: userId,
    icon: 'user',
    link: '/account',
  }).catch(() => {})

  return user
}

const RESET_TOKEN_EXPIRY_HOURS = parseInt(process.env.PASSWORD_RESET_EXPIRY_HOURS || '1', 10)

async function requestPasswordReset(email) {
  if (!email || typeof email !== 'string') {
    throw new AppError('Email is required', 400)
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.securityQuestion) {
    return { hasSecurityQuestion: false, message: 'If the account exists, a security question would be presented.' }
  }

  return { hasSecurityQuestion: true, securityQuestion: user.securityQuestion, email: user.email }
}

const MAX_RECOVERY_ATTEMPTS = parseInt(process.env.MAX_RECOVERY_ATTEMPTS || '3', 10)
const RECOVERY_LOCKOUT_MINUTES = parseInt(process.env.RECOVERY_LOCKOUT_MINUTES || '60', 10)

async function verifySecurityAnswer(email, answer) {
  if (!email || !answer) {
    throw new AppError('Email and answer are required', 400)
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.securityQuestion || !user.securityAnswerHash) {
    throw new AppError('No security question configured for this account', 400)
  }

  if (user.recoveryLockedUntil && user.recoveryLockedUntil > new Date()) {
    const remaining = Math.ceil((user.recoveryLockedUntil.getTime() - Date.now()) / 60000)
    throw new AppError(`Security question locked. Try again in ${remaining} minute(s).`, 429)
  }

  const isValid = await bcrypt.compare(normalizeAnswer(answer), user.securityAnswerHash)
  if (!isValid) {
    const attempts = (user.recoveryAttempts || 0) + 1
    const updateData = { recoveryAttempts: attempts }
    if (attempts >= MAX_RECOVERY_ATTEMPTS) {
      updateData.recoveryLockedUntil = new Date(Date.now() + RECOVERY_LOCKOUT_MINUTES * 60 * 1000)
    }
    await prisma.user.update({ where: { id: user.id }, data: updateData })
    if (attempts >= MAX_RECOVERY_ATTEMPTS) {
      throw new AppError(`Security question locked for ${RECOVERY_LOCKOUT_MINUTES} minutes due to too many failed attempts.`, 429)
    }
    throw new AppError('Incorrect answer', 401)
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { recoveryAttempts: 0, recoveryLockedUntil: null },
  })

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

  return { token, message: 'Answer verified. Use the token to reset your password.' }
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
    select: { userId: true, expiresAt: true, usedAt: true, id: true },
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

const COUNTRIES = [
  { value: '', label: 'Select your country' },
  { value: '223', label: 'United States' },
  { value: '38', label: 'Canada' },
  { value: '73', label: 'France' },
  { value: '101', label: 'United Kingdom' },
  { value: '82', label: 'Germany' },
  { value: '83', label: 'Italy' },
  { value: '68', label: 'Spain' },
  { value: '13', label: 'Australia' },
]

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California',
  'Colorado', 'Connecticut', 'Delaware', 'District of Columbia',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana',
  'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
  'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri',
  'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey',
  'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
  'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina',
  'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia',
  'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
]

function getRegisterData() {
  return { countries: COUNTRIES, states: US_STATES, securityQuestions: SECURITY_QUESTIONS }
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, password: true },
  })
  if (!user || !user.password) {
    throw new AppError('Current password is incorrect', 401)
  }
  const valid = await bcrypt.compare(currentPassword, user.password)
  if (!valid) {
    throw new AppError('Current password is incorrect', 401)
  }
  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS)
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  })
  return { message: 'Password changed successfully' }
}

async function deleteAccount(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  })
  if (!user) {
    throw new AppError('User not found', 404)
  }
  await prisma.user.update({
    where: { id: userId },
    data: { isGuest: true, email: `deleted-${userId}@deleted`, firstName: 'Deleted', lastName: 'Account' },
  })
  return { message: 'Account deleted successfully' }
}

module.exports = { register, login, googleLogin, refreshTokens, logout, getProfile, updateProfile, changePassword, deleteAccount, requestPasswordReset, verifySecurityAnswer, resetPassword, lookupRefreshToken, SECURITY_QUESTIONS, getRegisterData }
