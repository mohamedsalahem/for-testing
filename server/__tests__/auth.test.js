const request = require('supertest')
const app = require('../src/app')
const { createUser, cleanDb, TEST_PASSWORD, prisma } = require('./helpers')

beforeEach(async () => {
  await cleanDb()
})

describe('POST /api/auth/register', () => {
  it('registers a new user and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'newuser@test.com', password: TEST_PASSWORD, firstName: 'Alice', lastName: 'Smith' })

    expect(res.status).toBe(201)
    expect(res.body.token).toBeDefined()
    expect(res.body.user.email).toBe('newuser@test.com')
    expect(res.body.user.firstName).toBe('Alice')
  })

  it('rejects duplicate email', async () => {
    await createUser({ email: 'dup@test.com' })

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'dup@test.com', password: TEST_PASSWORD })

    expect(res.status).toBe(409)
    expect(res.body.error).toMatch(/already registered/i)
  })

  it('rejects short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'x@test.com', password: '123' })

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/at least 8 characters/i)
  })

  it('rejects invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: TEST_PASSWORD })

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/valid email/i)
  })
})

describe('POST /api/auth/login', () => {
  it('logs in with valid credentials', async () => {
    await createUser({ email: 'login@test.com' })

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@test.com', password: TEST_PASSWORD })

    expect(res.status).toBe(200)
    expect(res.body.token).toBeDefined()
    expect(res.body.user.email).toBe('login@test.com')
  })

  it('rejects wrong password', async () => {
    await createUser({ email: 'wrongpw@test.com' })

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrongpw@test.com', password: 'WrongPassword999' })

    expect(res.status).toBe(401)
    expect(res.body.error).toMatch(/invalid/i)
  })

  it('rejects nonexistent email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: TEST_PASSWORD })

    expect(res.status).toBe(401)
    expect(res.body.error).toMatch(/invalid/i)
  })

  it('rejects missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'x@test.com' })

    expect(res.status).toBe(401)
  })
})

describe('GET /api/auth/me', () => {
  it('returns the authenticated user profile', async () => {
    const user = await createUser({ email: 'me@test.com', firstName: 'Jane' })
    const token = require('./helpers').getToken(user) // eslint-disable-line

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.user.email).toBe('me@test.com')
    expect(res.body.user.firstName).toBe('Jane')
  })

  it('rejects request without token', async () => {
    const res = await request(app).get('/api/auth/me')
    expect(res.status).toBe(401)
    expect(res.body.error).toMatch(/authentication required/i)
  })

  it('rejects invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid-token')

    expect(res.status).toBe(401)
    expect(res.body.error).toMatch(/invalid or expired token/i)
  })
})
