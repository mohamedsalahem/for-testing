const request = require('supertest')
const app = require('../src/app')
const { createUser, createProduct, authHeader, cleanDb, prisma } = require('./helpers')

beforeEach(async () => {
  await cleanDb()
})

describe('Cart API', () => {
  let user, product, headers

  beforeEach(async () => {
    user = await createUser()
    product = await createProduct({ stock: 50 })
    headers = { Authorization: authHeader(user) }
  })

  describe('GET /api/cart', () => {
    it('returns empty cart for new user', async () => {
      const res = await request(app).get('/api/cart').set(headers)
      expect(res.status).toBe(200)
      expect(res.body.CartItem).toEqual([])
    })

    it('returns cart with items', async () => {
      await request(app).post('/api/cart/items').set(headers).send({ productId: product.id, quantity: 2 })

      const res = await request(app).get('/api/cart').set(headers)
      expect(res.status).toBe(200)
      expect(res.body.CartItem).toHaveLength(1)
      expect(res.body.CartItem[0].quantity).toBe(2)
    })
  })

  describe('POST /api/cart/items', () => {
    it('adds item to cart', async () => {
      const res = await request(app)
        .post('/api/cart/items')
        .set(headers)
        .send({ productId: product.id, quantity: 1 })

      expect(res.status).toBe(201)
      expect(res.body.productId).toBe(product.id)
    })

    it('increments quantity when adding same product', async () => {
      await request(app).post('/api/cart/items').set(headers).send({ productId: product.id, quantity: 1 })
      await request(app).post('/api/cart/items').set(headers).send({ productId: product.id, quantity: 2 })

      const cart = await prisma.cart.findFirst({ where: { userId: user.id }, include: { CartItem: true } })
      expect(cart.CartItem).toHaveLength(1)
      expect(cart.CartItem[0].quantity).toBe(3)
    })

    it('rejects missing productId', async () => {
      const res = await request(app).post('/api/cart/items').set(headers).send({ quantity: 1 })
      expect(res.status).toBe(400)
    })

    it('rejects invalid quantity', async () => {
      const res = await request(app)
        .post('/api/cart/items')
        .set(headers)
        .send({ productId: product.id, quantity: -1 })

      expect(res.status).toBe(400)
    })

    it('rejects nonexistent product', async () => {
      const res = await request(app)
        .post('/api/cart/items')
        .set(headers)
        .send({ productId: 'nonexistent', quantity: 1 })

      expect(res.status).toBe(404)
    })
  })

  describe('PUT /api/cart/items/:id', () => {
    it('updates item quantity', async () => {
      const add = await request(app).post('/api/cart/items').set(headers).send({ productId: product.id, quantity: 1 })

      const res = await request(app)
        .put(`/api/cart/items/${add.body.id}`)
        .set(headers)
        .send({ quantity: 5 })

      expect(res.status).toBe(200)
      expect(res.body.quantity).toBe(5)
    })

    it('rejects quantity below 1', async () => {
      const add = await request(app).post('/api/cart/items').set(headers).send({ productId: product.id, quantity: 1 })

      const res = await request(app)
        .put(`/api/cart/items/${add.body.id}`)
        .set(headers)
        .send({ quantity: 0 })

      expect(res.status).toBe(400)
    })
  })

  describe('DELETE /api/cart/items/:id', () => {
    it('removes item from cart', async () => {
      const add = await request(app).post('/api/cart/items').set(headers).send({ productId: product.id, quantity: 1 })

      const res = await request(app).delete(`/api/cart/items/${add.body.id}`).set(headers)
      expect(res.status).toBe(200)

      const cart = await prisma.cart.findFirst({ where: { userId: user.id }, include: { CartItem: true } })
      expect(cart.CartItem).toHaveLength(0)
    })
  })

  describe('Cart totals recalculation', () => {
    it('recalculates totals after adding item', async () => {
      await request(app).post('/api/cart/items').set(headers).send({ productId: product.id, quantity: 2 })

      const res = await request(app).get('/api/cart').set(headers)
      expect(res.body.subtotal).toBe(product.price * 2)
      expect(res.body.shipping).toBeGreaterThan(0)
      expect(res.body.total).toBe(res.body.subtotal + res.body.shipping)
    })

    it('waives shipping over 50', async () => {
      const p2 = await createProduct({ price: 60, stock: 10 })
      await request(app).post('/api/cart/items').set(headers).send({ productId: p2.id, quantity: 1 })

      const res = await request(app).get('/api/cart').set(headers)
      expect(res.body.shipping).toBe(0)
      expect(res.body.total).toBe(p2.price)
    })

    it('recalculates after updating quantity', async () => {
      const p3 = await createProduct({ price: 10, stock: 20 })
      const add = await request(app).post('/api/cart/items').set(headers).send({ productId: p3.id, quantity: 1 })

      await request(app).put(`/api/cart/items/${add.body.id}`).set(headers).send({ quantity: 10 })

      const res = await request(app).get('/api/cart').set(headers)
      expect(res.body.subtotal).toBe(100)
    })

    it('recalculates after removal', async () => {
      const add = await request(app).post('/api/cart/items').set(headers).send({ productId: product.id, quantity: 2 })
      await request(app).delete(`/api/cart/items/${add.body.id}`).set(headers)

      const res = await request(app).get('/api/cart').set(headers)
      expect(res.body.subtotal).toBe(0)
      expect(res.body.total).toBe(0)
    })
  })

  describe('Guest cart merge with transaction safety', () => {
    it('merges guest cart into user cart on registration', async () => {
      const GUEST_ID = 'merge-transaction-test'
      const p1 = await createProduct({ price: 25, stock: 50 })
      const p2 = await createProduct({ price: 30, stock: 50 })

      await request(app).post('/api/cart/items').set('x-guest-id', GUEST_ID).send({ productId: p1.id, quantity: 2 })
      await request(app).post('/api/cart/items').set('x-guest-id', GUEST_ID).send({ productId: p2.id, quantity: 1 })

      const res = await request(app)
        .post('/api/auth/register')
        .set('x-guest-id', GUEST_ID)
        .send({ email: 'merge-tx@test.com', password: 'TestPassword123', firstName: 'Merge', lastName: 'Tx' })

      expect(res.status).toBe(201)

      const cartRes = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${res.body.token}`)

      expect(cartRes.body.CartItem).toHaveLength(2)
      expect(cartRes.body.subtotal).toBe(25 * 2 + 30 * 1)
    })
  })

  describe('Guest cart via x-guest-id', () => {
    const GUEST_ID = 'guest-cart-test-123'

    it('creates guest cart with x-guest-id header', async () => {
      const res = await request(app)
        .post('/api/cart/items')
        .set('x-guest-id', GUEST_ID)
        .send({ productId: product.id, quantity: 1 })

      expect(res.status).toBe(201)
    })

    it('returns guest cart items', async () => {
      await request(app)
        .post('/api/cart/items')
        .set('x-guest-id', GUEST_ID)
        .send({ productId: product.id, quantity: 2 })

      const res = await request(app).get('/api/cart').set('x-guest-id', GUEST_ID)
      expect(res.status).toBe(200)
      expect(res.body.CartItem).toHaveLength(1)
    })

    it('returns error for missing guest id', async () => {
      const res = await request(app).post('/api/cart/items').send({ productId: product.id, quantity: 1 })
      expect(res.status).toBe(400)
    })
  })
})
