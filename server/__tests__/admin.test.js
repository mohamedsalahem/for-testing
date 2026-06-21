const request = require('supertest')
const app = require('../src/app')
const {
  createUser, createAdmin, createProduct, authHeader,
  addCartItem, cleanDb, prisma,
} = require('./helpers')

beforeEach(async () => {
  await cleanDb()
})

async function createOrderFor(user, status = 'pending') {
  const product = await createProduct({ stock: 50 })
  await addCartItem(user.id, product.id, 1)
  const cart = await prisma.cart.findFirst({ where: { userId: user.id } })

  const order = await prisma.order.create({
    data: {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: user.id,
      subtotal: cart.subtotal,
      shipping: cart.shipping,
      total: cart.total,
      status,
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

describe('Admin API', () => {
  let admin, customer, adminHeaders, customerHeaders

  beforeEach(async () => {
    admin = await createAdmin({ email: 'admin@test.com' })
    customer = await createUser({ email: 'customer@test.com' })
    adminHeaders = { Authorization: authHeader(admin) }
    customerHeaders = { Authorization: authHeader(customer) }
  })

  describe('Access control', () => {
    it('allows admin access', async () => {
      const res = await request(app)
        .get('/api/admin/dashboard/stats')
        .set(adminHeaders)

      expect(res.status).toBe(200)
    })

    it('rejects non-admin access', async () => {
      const res = await request(app)
        .get('/api/admin/dashboard/stats')
        .set(customerHeaders)

      expect(res.status).toBe(403)
    })

    it('rejects unauthenticated access', async () => {
      const res = await request(app).get('/api/admin/dashboard/stats')
      expect(res.status).toBe(401)
    })
  })

  describe('PUT /api/admin/orders/:id/status', () => {
    it('admin can update order status', async () => {
      const order = await createOrderFor(customer, 'pending')

      const res = await request(app)
        .put(`/api/admin/orders/${order.id}/status`)
        .set(adminHeaders)
        .send({ status: 'confirmed' })

      expect(res.status).toBe(200)
      expect(res.body.status).toBe('confirmed')
    })

    it('rejects invalid status transition', async () => {
      const order = await createOrderFor(customer, 'delivered')

      const res = await request(app)
        .put(`/api/admin/orders/${order.id}/status`)
        .set(adminHeaders)
        .send({ status: 'pending' })

      expect(res.status).toBe(400)
      expect(res.body.code).toBe('INVALID_STATUS')
    })

    it('rejects invalid status value', async () => {
      const order = await createOrderFor(customer, 'pending')

      const res = await request(app)
        .put(`/api/admin/orders/${order.id}/status`)
        .set(adminHeaders)
        .send({ status: 'nonexistent' })

      expect(res.status).toBe(400)
    })

    it('follows allowed transitions: pending -> confirmed -> shipped -> delivered', async () => {
      const order = await createOrderFor(customer, 'pending')

      await request(app).put(`/api/admin/orders/${order.id}/status`).set(adminHeaders).send({ status: 'confirmed' })
      await request(app).put(`/api/admin/orders/${order.id}/status`).set(adminHeaders).send({ status: 'shipped' })
      const res = await request(app).put(`/api/admin/orders/${order.id}/status`).set(adminHeaders).send({ status: 'delivered' })

      expect(res.status).toBe(200)
      expect(res.body.status).toBe('delivered')
    })

    it('allows cancellation from pending', async () => {
      const order = await createOrderFor(customer, 'pending')

      const res = await request(app)
        .put(`/api/admin/orders/${order.id}/status`)
        .set(adminHeaders)
        .send({ status: 'cancelled' })

      expect(res.status).toBe(200)
      expect(res.body.status).toBe('cancelled')
    })

    it('prevents cancellation after shipped', async () => {
      const order = await createOrderFor(customer, 'shipped')

      const res = await request(app)
        .put(`/api/admin/orders/${order.id}/status`)
        .set(adminHeaders)
        .send({ status: 'cancelled' })

      expect(res.status).toBe(400)
      expect(res.body.code).toBe('INVALID_STATUS')
    })
  })

  describe('GET /api/admin/dashboard/stats', () => {
    it('returns dashboard statistics', async () => {
      await createOrderFor(customer, 'delivered')
      await createOrderFor(customer, 'pending')

      const res = await request(app)
        .get('/api/admin/dashboard/stats')
        .set(adminHeaders)

      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('totalOrders')
      expect(res.body).toHaveProperty('totalUsers')
      expect(res.body).toHaveProperty('totalRevenue')
      expect(res.body).toHaveProperty('totalProducts')
      expect(res.body).toHaveProperty('recentOrders')
      expect(res.body.totalOrders).toBe(2)
    })
  })

  describe('GET /api/admin/dashboard/orders-by-status', () => {
    it('returns counts grouped by status', async () => {
      await createOrderFor(customer, 'pending')
      await createOrderFor(customer, 'pending')
      await createOrderFor(customer, 'delivered')

      const res = await request(app)
        .get('/api/admin/dashboard/orders-by-status')
        .set(adminHeaders)

      expect(res.status).toBe(200)
      expect(res.body.pending).toBe(2)
      expect(res.body.delivered).toBe(1)
    })
  })

  describe('GET /api/admin/dashboard/top-products', () => {
    it('returns top selling products', async () => {
      await createOrderFor(customer, 'delivered')

      const res = await request(app)
        .get('/api/admin/dashboard/top-products')
        .set(adminHeaders)

      expect(res.status).toBe(200)
      expect(Array.isArray(res.body)).toBe(true)
      expect(res.body.length).toBeGreaterThan(0)
      expect(res.body[0]).toHaveProperty('productId')
      expect(res.body[0]).toHaveProperty('totalSold')
    })
  })

  describe('GET /api/admin/dashboard/user-growth', () => {
    it('returns user registration by month', async () => {
      const res = await request(app)
        .get('/api/admin/dashboard/user-growth')
        .set(adminHeaders)

      expect(res.status).toBe(200)
      expect(Array.isArray(res.body)).toBe(true)
      if (res.body.length > 0) {
        expect(res.body[0]).toHaveProperty('month')
        expect(res.body[0]).toHaveProperty('count')
      }
    })
  })
})
