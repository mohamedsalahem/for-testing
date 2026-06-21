const request = require('supertest')
const app = require('../src/app')
const {
  createUser, createProduct, authHeader, addCartItem,
  cleanDb, prisma,
} = require('./helpers')

beforeEach(async () => {
  await cleanDb()
})

async function createOrderFor(user) {
  const product = await createProduct({ stock: 50 })
  await addCartItem(user.id, product.id, 1)
  const cart = await prisma.cart.findFirst({ where: { userId: user.id } })
  if (!cart) throw new Error('Cart not found')

  const order = await prisma.order.create({
    data: {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: user.id,
      subtotal: cart.subtotal,
      shipping: cart.shipping,
      total: cart.total,
      status: 'pending',
      shippingAddress: '123 Test St',
      paymentMethod: 'card',
      OrderItem: {
        create: [{
          id: `oi-${Date.now()}`,
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.price,
          totalPrice: product.price,
        }],
      },
    },
    include: { OrderItem: true },
  })

  await prisma.cart.update({
    where: { id: cart.id },
    data: { subtotal: 0, shipping: 0, total: 0 },
  })
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })

  return order
}

describe('Orders API', () => {
  describe('GET /api/orders', () => {
    it('returns authenticated users orders', async () => {
      const user = await createUser()
      await createOrderFor(user)
      await createOrderFor(user)

      const res = await request(app)
        .get('/api/orders')
        .set('Authorization', authHeader(user))

      expect(res.status).toBe(200)
      expect(res.body.orders).toHaveLength(2)
      expect(res.body.pagination.total).toBe(2)
    })

    it('does not include other users orders', async () => {
      const userA = await createUser({ email: 'a@test.com' })
      const userB = await createUser({ email: 'b@test.com' })
      await createOrderFor(userA)

      const res = await request(app)
        .get('/api/orders')
        .set('Authorization', authHeader(userB))

      expect(res.status).toBe(200)
      expect(res.body.orders).toHaveLength(0)
    })

    it('requires authentication', async () => {
      const res = await request(app).get('/api/orders')
      expect(res.status).toBe(401)
    })
  })

  describe('GET /api/orders pagination', () => {
    it('respects page and limit', async () => {
      const user = await createUser()
      for (let i = 0; i < 5; i++) await createOrderFor(user)

      const res = await request(app)
        .get('/api/orders?page=1&limit=2')
        .set('Authorization', authHeader(user))

      expect(res.status).toBe(200)
      expect(res.body.orders).toHaveLength(2)
      expect(res.body.pagination.total).toBe(5)
      expect(res.body.pagination.totalPages).toBe(3)
      expect(res.body.pagination.page).toBe(1)
      expect(res.body.pagination.limit).toBe(2)
    })

    it('returns second page correctly', async () => {
      const user = await createUser()
      for (let i = 0; i < 4; i++) await createOrderFor(user)

      const res = await request(app)
        .get('/api/orders?page=2&limit=3')
        .set('Authorization', authHeader(user))

      expect(res.status).toBe(200)
      expect(res.body.orders).toHaveLength(1)
      expect(res.body.pagination.page).toBe(2)
    })
  })

  describe('GET /api/orders status filtering', () => {
    it('filters by status', async () => {
      const user = await createUser()
      const o1 = await createOrderFor(user)
      await prisma.order.update({ where: { id: o1.id }, data: { status: 'delivered' } })
      const o2 = await createOrderFor(user)
      await prisma.order.update({ where: { id: o2.id }, data: { status: 'cancelled' } })
      const o3 = await createOrderFor(user)
      // keep o3 as pending

      const res = await request(app)
        .get('/api/orders?status=pending')
        .set('Authorization', authHeader(user))

      expect(res.status).toBe(200)
      expect(res.body.orders).toHaveLength(1)
      expect(res.body.orders[0].status).toBe('pending')
    })
  })

  describe('GET /api/orders/:id', () => {
    it('returns own order by id', async () => {
      const user = await createUser()
      const order = await createOrderFor(user)

      const res = await request(app)
        .get(`/api/orders/${order.id}`)
        .set('Authorization', authHeader(user))

      expect(res.status).toBe(200)
      expect(res.body.id).toBe(order.id)
    })

    it('blocks access to other users order', async () => {
      const userA = await createUser({ email: 'a@test.com' })
      const userB = await createUser({ email: 'b@test.com' })
      const order = await createOrderFor(userA)

      const res = await request(app)
        .get(`/api/orders/${order.id}`)
        .set('Authorization', authHeader(userB))

      expect(res.status).toBe(404)
    })
  })
})
