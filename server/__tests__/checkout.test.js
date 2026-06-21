const request = require('supertest')
const app = require('../src/app')
const {
  createUser, createProduct, authHeader, addCartItem,
  cleanDb, prisma, TEST_PASSWORD,
} = require('./helpers')

beforeEach(async () => {
  await cleanDb()
})

describe('Checkout API', () => {
  let user, product, headers

  beforeEach(async () => {
    user = await createUser()
    product = await createProduct({ stock: 10 })
    headers = { Authorization: authHeader(user) }
  })

  describe('GET /api/checkout/shipping', () => {
    it('returns shipping options', async () => {
      const res = await request(app).get('/api/checkout/shipping')
      expect(res.status).toBe(200)
      expect(Array.isArray(res.body)).toBe(true)
      expect(res.body.length).toBeGreaterThan(0)
      expect(res.body[0]).toHaveProperty('id')
      expect(res.body[0]).toHaveProperty('price')
    })
  })

  describe('POST /api/checkout', () => {
    it('requires authentication', async () => {
      const res = await request(app)
        .post('/api/checkout')
        .send({ shippingAddress: '123 Test St', paymentMethod: 'card' })
      expect(res.status).toBe(401)
    })

    it('creates an order successfully', async () => {
      await addCartItem(user.id, product.id, 2)

      const res = await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({ shippingAddress: '123 Test St', paymentMethod: 'card', shippingOption: 'standard' })

      expect(res.status).toBe(201)
      expect(res.body.id).toMatch(/^order-/)
      expect(res.body.status).toBe('pending')
      expect(res.body.OrderItem).toHaveLength(1)
      expect(res.body.OrderItem[0].productId).toBe(product.id)
    })

    it('deducts inventory on order', async () => {
      await addCartItem(user.id, product.id, 3)

      await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({ shippingAddress: '123 Test St', paymentMethod: 'card', shippingOption: 'standard' })

      const updated = await prisma.product.findUnique({ where: { id: product.id } })
      expect(updated.stock).toBe(7)
    })

    it('clears cart after successful checkout', async () => {
      await addCartItem(user.id, product.id, 1)

      await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({ shippingAddress: '123 Test St', paymentMethod: 'card', shippingOption: 'standard' })

      const cart = await prisma.cart.findFirst({ where: { userId: user.id }, include: { CartItem: true } })
      expect(cart.CartItem).toHaveLength(0)
      expect(cart.total).toBe(0)
      expect(cart.subtotal).toBe(0)
    })

    it('prevents checkout when stock is insufficient', async () => {
      const lowStock = await createProduct({ stock: 1 })
      await addCartItem(user.id, lowStock.id, 5)

      const res = await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({ shippingAddress: '123 Test St', paymentMethod: 'card', shippingOption: 'standard' })

      expect(res.status).toBe(400)
      expect(res.body.code).toBe('OUT_OF_STOCK')
    })

    it('prevents duplicate checkout via idempotency key', async () => {
      await addCartItem(user.id, product.id, 1)

      const body = { shippingAddress: '123 Test St', paymentMethod: 'card', shippingOption: 'standard' }

      const first = await request(app)
        .post('/api/checkout')
        .set(headers)
        .set('x-idempotency-key', 'idem-test-1')
        .send(body)

      expect(first.status).toBe(201)

      const second = await request(app)
        .post('/api/checkout')
        .set(headers)
        .set('x-idempotency-key', 'idem-test-1')
        .send(body)

      expect(second.status).toBe(201)
      expect(second.body.id).toBe(first.body.id)

      const orders = await prisma.order.findMany({ where: { userId: user.id } })
      expect(orders).toHaveLength(1)
    })

    it('returns cached order on idempotent replay with empty cart', async () => {
      await addCartItem(user.id, product.id, 1)

      const first = await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({ shippingAddress: '123 Test St', paymentMethod: 'card', shippingOption: 'standard' })
      expect(first.status).toBe(201)

      const second = await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({ shippingAddress: '123 Test St', paymentMethod: 'card', shippingOption: 'standard' })

      expect(second.status).toBe(201)
      expect(second.body.id).toBe(first.body.id)
    })

    it('validates required fields', async () => {
      await addCartItem(user.id, product.id, 1)

      const res = await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({})

      expect(res.status).toBe(400)
    })

    it('validates shipping option', async () => {
      await addCartItem(user.id, product.id, 1)

      const res = await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({ shippingAddress: '123 Test St', paymentMethod: 'card', shippingOption: 'invalid-option' })

      expect(res.status).toBe(400)
    })
  })

  describe('Concurrent checkout (race condition)', () => {
    it('prevents two users from buying the same last item', async () => {
      const lastItem = await createProduct({ stock: 1 })
      const userA = await createUser({ email: 'race-a@test.com' })
      const userB = await createUser({ email: 'race-b@test.com' })
      const headersA = { Authorization: authHeader(userA) }
      const headersB = { Authorization: authHeader(userB) }

      await addCartItem(userA.id, lastItem.id, 1)
      await addCartItem(userB.id, lastItem.id, 1)

      const body = { shippingAddress: '123 Race St', paymentMethod: 'card', shippingOption: 'standard' }

      const [resA, resB] = await Promise.all([
        request(app).post('/api/checkout').set(headersA).send(body),
        request(app).post('/api/checkout').set(headersB).send(body),
      ])

      const successCount = [resA, resB].filter(r => r.status === 201).length
      const failCount = [resA, resB].filter(r => r.status !== 201).length

      expect(successCount).toBe(1)
      expect(failCount).toBe(1)

      const updated = await prisma.product.findUnique({ where: { id: lastItem.id } })
      expect(updated.stock).toBe(0)
    })
  })

  describe('Transaction rollback on failure', () => {
    it('does not create order when stock conflict occurs', async () => {
      await addCartItem(user.id, product.id, 20)

      const res = await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({ shippingAddress: '123 Test St', paymentMethod: 'card', shippingOption: 'standard' })

      expect(res.status).toBe(400)

      const orders = await prisma.order.findMany({ where: { userId: user.id } })
      expect(orders).toHaveLength(0)

      const updated = await prisma.product.findUnique({ where: { id: product.id } })
      expect(updated.stock).toBe(10)
    })

    it('does not create order when required fields are missing', async () => {
      await addCartItem(user.id, product.id, 1)

      const res = await request(app)
        .post('/api/checkout')
        .set(headers)
        .send({})

      expect(res.status).toBe(400)

      const orders = await prisma.order.findMany({ where: { userId: user.id } })
      expect(orders).toHaveLength(0)
    })
  })

  describe('Checkout with guest merge', () => {
    it('merges guest cart after registering new user', async () => {
      const GUEST_ID = 'merge-guest-checkout'
      await request(app)
        .post('/api/cart/items')
        .set('x-guest-id', GUEST_ID)
        .send({ productId: product.id, quantity: 2 })

      const res = await request(app)
        .post('/api/auth/register')
        .set('x-guest-id', GUEST_ID)
        .send({ email: 'merged@test.com', password: TEST_PASSWORD, firstName: 'Merge', lastName: 'Test' })

      expect(res.status).toBe(201)

      const cartRes = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${res.body.token}`)

      expect(cartRes.body.CartItem).toHaveLength(1)
      expect(cartRes.body.CartItem[0].quantity).toBe(2)
    })
  })
})
