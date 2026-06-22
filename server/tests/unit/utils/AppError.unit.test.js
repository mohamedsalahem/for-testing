const { AppError } = require('../../../src/utils/AppError')

describe('AppError', () => {
  test('creates error with message and default status 500', () => {
    const err = new AppError('Something went wrong')
    expect(err).toBeInstanceOf(Error)
    expect(err.message).toBe('Something went wrong')
    expect(err.statusCode).toBe(500)
    expect(err.status).toBe(500)
    expect(err.code).toBeNull()
    expect(err.name).toBe('AppError')
  })

  test('sets custom status code', () => {
    const err = new AppError('Not found', 404)
    expect(err.statusCode).toBe(404)
    expect(err.status).toBe(404)
  })

  test('sets error code', () => {
    const err = new AppError('Stock conflict', 409, 'STOCK_CONFLICT')
    expect(err.code).toBe('STOCK_CONFLICT')
    expect(err.statusCode).toBe(409)
  })

  test('can be thrown and caught', () => {
    function throwIt() {
      throw new AppError('Test error', 400)
    }
    expect(() => throwIt()).toThrow(AppError)
    expect(() => throwIt()).toThrow('Test error')
  })

  test('async rejection works', async () => {
    await expect(Promise.reject(new AppError('Async error', 401))).rejects.toThrow(AppError)
  })

  test('is instance of Error', () => {
    const err = new AppError('Test')
    expect(err instanceof Error).toBe(true)
  })
})
