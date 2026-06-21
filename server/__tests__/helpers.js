const prisma = require('../src/db/prisma')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('../src/middleware/auth')

const TEST_PASSWORD = 'TestPassword123'

async function createUser(overrides = {}) {
  const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  const user = await prisma.user.create({
    data: {
      id,
      email: `${id}@test.com`,
      password: await bcrypt.hash(TEST_PASSWORD, 10),
      firstName: 'Test',
      lastName: 'User',
      role: 'customer',
      ...overrides,
    },
  })
  const { password, ...safe } = user
  return safe
}

async function createAdmin(overrides = {}) {
  return createUser({ role: 'admin', ...overrides })
}

function getToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' })
}

function authHeader(user) {
  return `Bearer ${getToken(user)}`
}

async function createCategory(overrides = {}) {
  const id = `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  return prisma.category.create({
    data: {
      id,
      name: 'Test Category',
      slug: `${id}`,
      isVisible: true,
      ...overrides,
    },
  })
}

async function createBrand(overrides = {}) {
  const id = `brd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  return prisma.brand.create({
    data: {
      id,
      name: 'Test Brand',
      slug: `${id}`,
      isVisible: true,
      ...overrides,
    },
  })
}

async function createProduct(overrides = {}) {
  const cat = overrides.category || await createCategory()
  const brd = overrides.brand || await createBrand()
  const id = `prd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  return prisma.product.create({
    data: {
      id,
      name: 'Test Product',
      slug: `${id}`,
      price: 29.99,
      stock: 100,
      isVisible: true,
      categoryId: cat.id,
      brandId: brd.id,
      ...overrides,
      categoryId: overrides.categoryId || cat.id,
      brandId: overrides.brandId || brd.id,
    },
  })
}

async function addCartItem(userId, productId, quantity = 1) {
  let cart = await prisma.cart.findFirst({ where: { userId } })
  if (!cart) {
    cart = await prisma.cart.create({
      data: { id: `cart-${userId}`, userId },
    })
  }

  const existing = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId },
  })

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + quantity },
    })
  } else {
    const product = await prisma.product.findUnique({ where: { id: productId } })
    await prisma.cartItem.create({
      data: {
        id: `ci-${cart.id}-${productId}`,
        cartId: cart.id,
        productId,
        productName: product?.name || 'Test Product',
        quantity,
        unitPrice: product?.price || 29.99,
      },
    })
  }

  const items = await prisma.cartItem.findMany({ where: { cartId: cart.id } })
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  const shipping = subtotal >= 50 ? 0 : 5.99
  const total = subtotal + shipping

  await prisma.cart.update({
    where: { id: cart.id },
    data: { subtotal, shipping, total },
  })

  return cart
}

async function cleanDb() {
  await prisma.category.updateMany({ where: {}, data: { parentId: null } })
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0')
  const tables = [
    'cartItem', 'orderItem', 'wishlistItem', 'productImage',
    'notification', 'idempotencyRecord',
    'order', 'cart', 'product',
    'category', 'brand',
    'user', 'banner', 'influencer', 'trend', 'homeBrand',
  ]
  for (const t of tables) {
    await prisma[t].deleteMany()
  }
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1')
}

module.exports = {
  createUser, createAdmin, getToken, authHeader,
  createCategory, createBrand, createProduct, addCartItem,
  cleanDb, prisma, TEST_PASSWORD,
}
