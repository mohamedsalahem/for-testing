const prisma = require('../db/prisma')
const crypto = require('crypto')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('../middleware/auth')

const SALT_ROUNDS = 10
const TOKEN_EXPIRY = '7d'

// JWT payload: { id, email, role }
// No refresh token mechanism — frontend must re-authenticate after expiry
// 401 responses should trigger client-side logout / redirect to login

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function register({ email, password, firstName, lastName, gender, address, surname, firstname, address1 }, guestId) {
  if (!email || !EMAIL_RE.test(email)) {
    throw Object.assign(new Error('Valid email is required'), { status: 400 })
  }
  if (!password || password.length < 8) {
    throw Object.assign(new Error('Password must be at least 8 characters'), { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    throw Object.assign(new Error('Email already registered'), { status: 409 })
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

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  )

  return { token, user }
}

async function login(email, password, guestId) {
  if (!email || !password) {
    throw Object.assign(new Error('Email and password are required'), { status: 400 })
  }
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.password) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 })
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 })
  }

  if (guestId) {
    const cartService = require('./cart.service')
    await cartService.mergeGuestCart(user.id, guestId)
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  )

  return { token, user }
}

async function getProfile(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 })
  }
  return user
}

async function googleLogin(googleToken) {
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${googleToken}`)
  if (!response.ok) {
    throw Object.assign(new Error('Invalid Google token'), { status: 401 })
  }

  const payload = await response.json()

  const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID
  if (GOOGLE_CLIENT_ID && payload.aud !== GOOGLE_CLIENT_ID) {
    throw Object.assign(new Error('Invalid token audience'), { status: 401 })
  }

  const { sub: googleId, email, given_name, family_name } = payload
  if (!email) {
    throw Object.assign(new Error('Google account must have an email'), { status: 400 })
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

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  )

  return { token, user }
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

async function requestPasswordReset(email) {
  if (!email || typeof email !== 'string') {
    throw Object.assign(new Error('Email is required'), { status: 400 })
  }
  return { message: 'If the email exists, a reset link has been sent' }
}

async function resetPassword(token, newPassword) {
  throw Object.assign(new Error('Password reset not implemented'), { status: 501 })
}

module.exports = { register, login, googleLogin, getProfile, updateProfile, requestPasswordReset, resetPassword }
