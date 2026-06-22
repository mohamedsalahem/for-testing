const { requestId } = require('../../../src/middleware/requestId')

jest.mock('crypto')

const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('deadbeef-1234')
})

describe('requestId middleware', () => {
  test('generates req.id from x-request-id header when present', () => {
    const req = { headers: { 'x-request-id': 'client-generated-id' } }
    const res = { setHeader: jest.fn() }
    const next = jest.fn()

    requestId(req, res, next)

    expect(req.id).toBe('client-generated-id')
    expect(res.setHeader).toHaveBeenCalledWith('x-request-id', 'client-generated-id')
    expect(next).toHaveBeenCalled()
  })

  test('generates a new req.id when x-request-id header is absent', () => {
    const req = { headers: {} }
    const res = { setHeader: jest.fn() }
    const next = jest.fn()

    requestId(req, res, next)

    expect(req.id).toContain('req-')
    expect(req.id).toBe('req-deadbeef')
    expect(res.setHeader).toHaveBeenCalledWith('x-request-id', req.id)
    expect(next).toHaveBeenCalled()
  })

  test('sets x-request-id response header', () => {
    const req = { headers: {} }
    const res = { setHeader: jest.fn() }
    const next = jest.fn()

    requestId(req, res, next)

    expect(res.setHeader).toHaveBeenCalledWith('x-request-id', expect.any(String))
  })
})
