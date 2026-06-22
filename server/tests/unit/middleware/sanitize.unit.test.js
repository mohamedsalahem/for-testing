const { sanitizeInput } = require('../../../src/middleware/sanitize')

describe('sanitize middleware — sanitizeInput', () => {
  test('strips script tags from body', () => {
    const req = { body: { name: '<script>alert("xss")</script>John' }, query: {}, params: {} }
    const next = jest.fn()

    sanitizeInput(req, {}, next)

    expect(req.body.name).not.toContain('<script>')
    expect(req.body.name).toContain('John')
    expect(next).toHaveBeenCalled()
  })

  test('preserves allowed tags like b, i, em', () => {
    const req = { body: { description: '<b>Bold</b> and <i>italic</i>' }, query: {}, params: {} }
    const next = jest.fn()

    sanitizeInput(req, {}, next)

    expect(req.body.description).toContain('<b>Bold</b>')
    expect(req.body.description).toContain('<i>italic</i>')
  })

  test('strips onclick and other event handlers', () => {
    const req = { body: { text: '<span onclick="alert(1)">Click me</span>' }, query: {}, params: {} }
    const next = jest.fn()

    sanitizeInput(req, {}, next)

    expect(req.body.text).not.toContain('onclick')
  })

  test('sanitizes nested objects', () => {
    const req = { body: { user: { name: '<script>alert(1)</script>Alice', city: 'NYC' } }, query: {}, params: {} }
    const next = jest.fn()

    sanitizeInput(req, {}, next)

    expect(req.body.user.name).not.toContain('<script>')
    expect(req.body.user.city).toBe('NYC')
  })

  test('sanitizes arrays', () => {
    const req = { body: { items: ['<script>alert(1)</script>', 'safe'] }, query: {}, params: {} }
    const next = jest.fn()

    sanitizeInput(req, {}, next)

    expect(req.body.items[0]).not.toContain('<script>')
    expect(req.body.items[1]).toBe('safe')
  })

  test('sanitizes query params', () => {
    const req = { body: {}, query: { search: '<script>hack</script>test' }, params: {} }
    const next = jest.fn()

    sanitizeInput(req, {}, next)

    expect(req.query.search).not.toContain('<script>')
    expect(req.query.search).toContain('test')
  })

  test('sanitizes params', () => {
    const req = { body: {}, query: {}, params: { slug: '<script>hack</script>test' } }
    const next = jest.fn()

    sanitizeInput(req, {}, next)

    expect(req.params.slug).not.toContain('<script>')
  })

  test('handles null and non-object body gracefully', () => {
    const req = { body: null, query: {}, params: {} }
    const next = jest.fn()

    sanitizeInput(req, {}, next)

    expect(next).toHaveBeenCalled()
  })

  test('preserves non-string values like numbers', () => {
    const req = { body: { price: 29.99, quantity: 5 }, query: {}, params: {} }
    const next = jest.fn()

    sanitizeInput(req, {}, next)

    expect(req.body.price).toBe(29.99)
    expect(req.body.quantity).toBe(5)
  })
})
