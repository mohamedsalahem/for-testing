process.env.JWT_SECRET = 'test-secret-for-auth-test'

const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockUser } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('bcrypt')
jest.mock('jsonwebtoken')
jest.mock('crypto')
jest.mock('google-auth-library')

const prisma = require('../../../src/db/prisma')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid-val')
  crypto.randomBytes.mockReturnValue(Buffer.from('0123456789abcdef0123456789abcdef', 'hex'))
  jwt.sign.mockReturnValue('mock-access-token')
})

describe('auth.service — register', () => {
  const authService = require('../../../src/services/auth.service')

  test('registers a new user successfully', async () => {
    const userData = { email: 'new@test.com', password: 'password123', firstName: 'Jane' }
    bcrypt.hash.mockResolvedValue('$2b$10$hashed')
    prisma.user.findUnique.mockResolvedValue(null)
    prisma.user.create.mockResolvedValue(mockUser({ email: 'new@test.com', firstName: 'Jane' }))
    prisma.refreshToken.create.mockResolvedValue({ token: 'ref-token' })

    const result = await authService.register(userData)

    expect(result.token).toBeDefined()
    expect(result.refreshToken).toBeDefined()
    expect(result.user.email).toBe('new@test.com')
    expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10)
  })

  test('rejects duplicate email', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser())

    await expect(authService.register({ email: 'test@example.com', password: 'password123' }))
      .rejects.toThrow(AppError)
    await expect(authService.register({ email: 'test@example.com', password: 'password123' }))
      .rejects.toThrow('Email already registered')
  })

  test('rejects invalid email', async () => {
    await expect(authService.register({ email: 'invalid', password: 'password123' }))
      .rejects.toThrow('Valid email is required')
  })

  test('rejects short password', async () => {
    await expect(authService.register({ email: 'a@b.com', password: '1234567' }))
      .rejects.toThrow('Password must be at least 8 characters')
  })

  test('merges guest cart when guestId provided', async () => {
    bcrypt.hash.mockResolvedValue('$2b$10$hashed')
    prisma.user.findUnique.mockResolvedValue(null)
    prisma.user.create.mockResolvedValue(mockUser({ email: 'guest@test.com' }))
    prisma.refreshToken.create.mockResolvedValue({ token: 'ref-token' })

    const cartService = require('../../../src/services/cart.service')
    cartService.mergeGuestCart = jest.fn().mockResolvedValue()

    await authService.register({ email: 'guest@test.com', password: 'password123' }, 'guest-abc')

    expect(cartService.mergeGuestCart).toHaveBeenCalledWith(expect.any(String), 'guest-abc')
  })
})

describe('auth.service — login', () => {
  const authService = require('../../../src/services/auth.service')

  test('logs in with valid credentials', async () => {
    const user = mockUser()
    bcrypt.compare.mockResolvedValue(true)
    prisma.user.findUnique.mockResolvedValue(user)
    prisma.refreshToken.create.mockResolvedValue({ token: 'ref-token' })

    const result = await authService.login('test@example.com', 'password123')

    expect(result.token).toBeDefined()
    expect(result.refreshToken).toBeDefined()
    expect(result.user.email).toBe('test@example.com')
  })

  test('rejects wrong password', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser())
    bcrypt.compare.mockResolvedValue(false)

    await expect(authService.login('test@example.com', 'wrongpass'))
      .rejects.toThrow('Invalid email or password')
  })

  test('rejects nonexistent email', async () => {
    prisma.user.findUnique.mockResolvedValue(null)

    await expect(authService.login('nobody@test.com', 'password123'))
      .rejects.toThrow('Invalid email or password')
  })

  test('rejects missing email', async () => {
    await expect(authService.login('', 'password123'))
      .rejects.toThrow('Email and password are required')
  })

  test('rejects missing password', async () => {
    await expect(authService.login('test@test.com', ''))
      .rejects.toThrow('Email and password are required')
  })

  test('merges guest cart on login with guestId', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser())
    bcrypt.compare.mockResolvedValue(true)
    prisma.refreshToken.create.mockResolvedValue({ token: 'ref-token' })

    const cartService = require('../../../src/services/cart.service')
    cartService.mergeGuestCart = jest.fn().mockResolvedValue()

    await authService.login('test@example.com', 'password123', 'guest-xyz')

    expect(cartService.mergeGuestCart).toHaveBeenCalled()
  })
})

describe('auth.service — googleLogin', () => {
  const { OAuth2Client } = require('google-auth-library')

  beforeAll(() => {
    process.env.GOOGLE_CLIENT_ID = 'test-google-client-id'
  })

  afterAll(() => {
    delete process.env.GOOGLE_CLIENT_ID
  })

  const authService = require('../../../src/services/auth.service')

  function mockGoogleVerifyIdToken(payload) {
    const mockInstance = OAuth2Client.mock.instances[0]
    if (mockInstance) {
      mockInstance.verifyIdToken.mockResolvedValue({
        getPayload: () => payload,
      })
    } else {
      OAuth2Client.mockImplementation(() => ({
        verifyIdToken: jest.fn().mockResolvedValue({
          getPayload: () => payload,
        }),
      }))
    }
  }

  beforeEach(() => {
    jest.clearAllMocks()
    OAuth2Client.mockImplementation(() => ({
      verifyIdToken: jest.fn(),
    }))
  })

  test('logs in with valid Google token (new user)', async () => {
    mockGoogleVerifyIdToken({ sub: 'google-1', email: 'google@test.com', given_name: 'Google', family_name: 'User' })
    prisma.user.findFirst.mockResolvedValue(null)
    prisma.user.create.mockResolvedValue(mockUser({ email: 'google@test.com', googleId: 'google-1' }))
    prisma.refreshToken.create.mockResolvedValue({ token: 'ref-token' })

    const result = await authService.googleLogin('valid-google-token')

    expect(result.token).toBeDefined()
    expect(result.user.email).toBe('google@test.com')
  })

  test('links existing email account to Google', async () => {
    const user = mockUser({ googleId: null })
    mockGoogleVerifyIdToken({ sub: 'google-2', email: user.email, given_name: 'John' })
    prisma.user.findFirst.mockResolvedValue(user)
    prisma.user.update.mockResolvedValue({ ...user, googleId: 'google-2' })
    prisma.refreshToken.create.mockResolvedValue({ token: 'ref-token' })

    const result = await authService.googleLogin('valid-google-token')

    expect(result.user.email).toBe(user.email)
    expect(prisma.user.update).toHaveBeenCalled()
  })

  test('rejects invalid Google token', async () => {
    OAuth2Client.mockImplementation(() => ({
      verifyIdToken: jest.fn().mockRejectedValue(new Error('Invalid token')),
    }))

    await expect(authService.googleLogin('bad-token')).rejects.toThrow('Invalid Google token')
  })
})

describe('auth.service — refreshTokens', () => {
  const authService = require('../../../src/services/auth.service')

  test('refreshes tokens successfully', async () => {
    const user = mockUser()
    const future = new Date(Date.now() + 86400000)
    prisma.refreshToken.findUnique.mockResolvedValue({
      token: 'valid-ref-token',
      expiresAt: future,
      User: user,
      id: 'rt-1',
    })
    prisma.refreshToken.delete.mockResolvedValue({})
    prisma.refreshToken.create.mockResolvedValue({ token: 'new-ref-token' })

    const result = await authService.refreshTokens('valid-ref-token')

    expect(result.token).toBeDefined()
    expect(result.refreshToken).toBeDefined()
    expect(prisma.refreshToken.delete).toHaveBeenCalled()
  })

  test('rejects missing refresh token', async () => {
    await expect(authService.refreshTokens()).rejects.toThrow('Refresh token is required')
    await expect(authService.refreshTokens(123)).rejects.toThrow('Refresh token is required')
  })

  test('rejects invalid refresh token', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue(null)

    await expect(authService.refreshTokens('bad-token')).rejects.toThrow('Invalid refresh token')
  })

  test('rejects expired refresh token', async () => {
    const past = new Date(Date.now() - 86400000)
    prisma.refreshToken.findUnique.mockResolvedValue({
      token: 'expired-token',
      expiresAt: past,
      User: mockUser(),
      id: 'rt-expired',
    })

    await expect(authService.refreshTokens('expired-token')).rejects.toThrow('Refresh token has expired')
    expect(prisma.refreshToken.delete).toHaveBeenCalled()
  })
})

describe('auth.service — logout', () => {
  const authService = require('../../../src/services/auth.service')

  test('logs out specific refresh token', async () => {
    prisma.refreshToken.deleteMany.mockResolvedValue({ count: 1 })

    const result = await authService.logout('user-1', 'ref-token')

    expect(result.message).toBe('Logged out')
    expect(prisma.refreshToken.deleteMany).toHaveBeenCalledWith({
      where: { token: 'ref-token', userId: 'user-1' },
    })
  })

  test('logs out all sessions when no refresh token provided', async () => {
    prisma.refreshToken.deleteMany.mockResolvedValue({ count: 3 })

    const result = await authService.logout('user-1')

    expect(result.message).toBe('Logged out')
    expect(prisma.refreshToken.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
    })
  })
})

describe('auth.service — getProfile', () => {
  const authService = require('../../../src/services/auth.service')

  test('returns user profile', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser())

    const result = await authService.getProfile('user-1')

    expect(result.email).toBe('test@example.com')
  })

  test('throws when user not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null)

    await expect(authService.getProfile('nonexistent')).rejects.toThrow('User not found')
  })
})

describe('auth.service — updateProfile', () => {
  const authService = require('../../../src/services/auth.service')

  test('updates user profile', async () => {
    prisma.user.update.mockResolvedValue(mockUser({ firstName: 'Updated' }))

    const result = await authService.updateProfile('user-1', { firstName: 'Updated' })

    expect(result.firstName).toBe('Updated')
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { firstName: 'Updated', lastName: undefined, gender: undefined, address: undefined },
    })
  })
})

describe('auth.service — requestPasswordReset', () => {
  const authService = require('../../../src/services/auth.service')

  test('generates reset token and returns generic message', async () => {
    process.env.CLIENT_URL = 'http://localhost:5173'
    prisma.user.findUnique.mockResolvedValue(mockUser())
    prisma.passwordResetToken.updateMany.mockResolvedValue({ count: 1 })
    prisma.passwordResetToken.create.mockResolvedValue({ id: 'prt-1', token: 'reset-token' })

    const result = await authService.requestPasswordReset('test@example.com')

    expect(result.message).toBe('If the email exists, a reset link has been sent')
    expect(prisma.passwordResetToken.create).toHaveBeenCalled()
  })

  test('returns same message for nonexistent email (security)', async () => {
    prisma.user.findUnique.mockResolvedValue(null)

    const result = await authService.requestPasswordReset('nobody@test.com')

    expect(result.message).toBe('If the email exists, a reset link has been sent')
  })

  test('rejects invalid email', async () => {
    await expect(authService.requestPasswordReset('')).rejects.toThrow('Email is required')
  })
})

describe('auth.service — resetPassword', () => {
  const authService = require('../../../src/services/auth.service')

  test('resets password successfully', async () => {
    const future = new Date(Date.now() + 86400000)
    prisma.passwordResetToken.findUnique.mockResolvedValue({
      id: 'prt-1',
      token: 'valid-token',
      userId: 'user-1',
      expiresAt: future,
      usedAt: null,
      User: mockUser(),
    })
    bcrypt.hash.mockResolvedValue('$2b$10$newhash')
    prisma.user.update.mockResolvedValue(mockUser())
    prisma.passwordResetToken.update.mockResolvedValue({})

    const result = await authService.resetPassword('valid-token', 'newpassword123')

    expect(result.message).toBe('Password has been reset successfully')
    expect(bcrypt.hash).toHaveBeenCalledWith('newpassword123', 10)
  })

  test('rejects expired token', async () => {
    const past = new Date(Date.now() - 86400000)
    prisma.passwordResetToken.findUnique.mockResolvedValue({
      id: 'prt-expired',
      token: 'expired',
      userId: 'user-1',
      expiresAt: past,
      usedAt: null,
    })

    await expect(authService.resetPassword('expired', 'newpassword123'))
      .rejects.toThrow('Reset token has expired')
  })

  test('rejects already used token', async () => {
    const future = new Date(Date.now() + 86400000)
    prisma.passwordResetToken.findUnique.mockResolvedValue({
      id: 'prt-used',
      token: 'used-token',
      userId: 'user-1',
      expiresAt: future,
      usedAt: new Date(),
    })

    await expect(authService.resetPassword('used-token', 'newpassword123'))
      .rejects.toThrow('Reset token has already been used')
  })

  test('rejects invalid token', async () => {
    prisma.passwordResetToken.findUnique.mockResolvedValue(null)

    await expect(authService.resetPassword('bad-token', 'newpassword123'))
      .rejects.toThrow('Invalid or expired reset token')
  })

  test('rejects short password', async () => {
    await expect(authService.resetPassword('token', '1234567'))
      .rejects.toThrow('Password must be at least 8 characters')
  })
})
