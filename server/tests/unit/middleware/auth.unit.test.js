process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-for-unit-tests'
process.env.NODE_ENV = 'test'

const jwt = require('jsonwebtoken')

const { authenticate, optionalAuth, requireRole } = require('../../../src/middleware/auth')

describe('auth middleware — authenticate', () => {
  test('sets req.user for valid token', () => {
    const decoded = { id: 'user-123', role: 'customer' }
    jest.spyOn(jwt, 'verify').mockReturnValue(decoded)

    const req = { headers: { authorization: 'Bearer valid-token' } }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    authenticate(req, res, next)

    expect(req.user).toEqual(decoded)
    expect(next).toHaveBeenCalled()
    expect(res.status).not.toHaveBeenCalled()
  })

  test('returns 401 when no authorization header', () => {
    const req = { headers: {} }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    authenticate(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ error: 'Authentication required' })
    expect(next).not.toHaveBeenCalled()
  })

  test('returns 401 when header does not start with Bearer', () => {
    const req = { headers: { authorization: 'Basic token' } }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    authenticate(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ error: 'Authentication required' })
  })

  test('returns 401 for invalid token', () => {
    jest.spyOn(jwt, 'verify').mockImplementation(() => { throw new Error('jwt malformed') })

    const req = { headers: { authorization: 'Bearer bad-token' } }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    authenticate(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid or expired token' })
  })
})

describe('auth middleware — optionalAuth', () => {
  test('sets req.user to null when no header', () => {
    const req = { headers: {} }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    optionalAuth(req, res, next)

    expect(req.user).toBeNull()
    expect(next).toHaveBeenCalled()
  })

  test('sets req.user to decoded payload for valid token', () => {
    const decoded = { id: 'user-123', role: 'customer' }
    jest.spyOn(jwt, 'verify').mockReturnValue(decoded)

    const req = { headers: { authorization: 'Bearer valid-token' } }
    const res = {}
    const next = jest.fn()

    optionalAuth(req, res, next)

    expect(req.user).toEqual(decoded)
    expect(next).toHaveBeenCalled()
  })

  test('sets req.user to null and continues for invalid token', () => {
    jest.spyOn(jwt, 'verify').mockImplementation(() => { throw new Error('invalid') })

    const req = { headers: { authorization: 'Bearer bad-token' } }
    const res = {}
    const next = jest.fn()

    optionalAuth(req, res, next)

    expect(req.user).toBeNull()
    expect(next).toHaveBeenCalled()
  })
})

describe('auth middleware — requireRole', () => {
  test('allows when user has required role', () => {
    const req = { user: { role: 'admin' } }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    const middleware = requireRole('admin')
    middleware(req, res, next)

    expect(next).toHaveBeenCalled()
  })

  test('allows when user has one of multiple roles', () => {
    const req = { user: { role: 'manager' } }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    const middleware = requireRole('admin', 'manager')
    middleware(req, res, next)

    expect(next).toHaveBeenCalled()
  })

  test('returns 403 when user lacks required role', () => {
    const req = { user: { role: 'customer' } }
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    const middleware = requireRole('admin')
    middleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({ error: 'Insufficient permissions' })
    expect(next).not.toHaveBeenCalled()
  })

  test('returns 401 when no user', () => {
    const req = {}
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    const middleware = requireRole('admin')
    middleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ error: 'Authentication required' })
  })
})
