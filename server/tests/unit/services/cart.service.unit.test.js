const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockCart, mockCartItem, mockProduct } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid-val')
})

describe('cart.service — getCart', () => {
  const cartService = require('../../../src/services/cart.service')

  test('returns existing cart for user', async () => {
    const cart = mockCart()
    prisma.cart.findFirst.mockResolvedValue(cart)

    const result = await cartService.getCart({ userId: 'user-123' })

    expect(result.id).toBe(cart.id)
    expect(result.CartItem).toHaveLength(1)
  })

  test('creates new cart when none exists', async () => {
    prisma.cart.findFirst.mockResolvedValue(null)
    prisma.cart.create.mockResolvedValue(mockCart({ id: 'cart-new' }))

    const result = await cartService.getCart({ userId: 'user-new' })

    expect(prisma.cart.create).toHaveBeenCalled()
    expect(result.id).toBe('cart-new')
  })

  test('throws when no identifier provided', async () => {
    await expect(cartService.getCart({})).rejects.toThrow('userId or guestId required')
  })
})

describe('cart.service — addItem', () => {
  const cartService = require('../../../src/services/cart.service')

  test('adds item to cart successfully', async () => {
    const product = mockProduct()
    prisma.cart.findFirst.mockResolvedValue(mockCart({ CartItem: [] }))
    prisma.product.findUnique.mockResolvedValue(product)
    prisma.cartItem.create.mockResolvedValue(mockCartItem())
    prisma.cartItem.findMany.mockResolvedValue([mockCartItem()])
    prisma.cart.update.mockResolvedValue(mockCart())

    const result = await cartService.addItem({ userId: 'user-123' }, { productId: 'prod-123', quantity: 1 })

    expect(result.productName).toBe('Test Product')
    expect(prisma.cartItem.create).toHaveBeenCalled()
  })

  test('rejects when product not found', async () => {
    prisma.cart.findFirst.mockResolvedValue(mockCart({ CartItem: [] }))
    prisma.product.findUnique.mockResolvedValue(null)

    await expect(cartService.addItem({ userId: 'user-123' }, { productId: 'nonexistent', quantity: 1 }))
      .rejects.toThrow('Product not found')
  })

  test('rejects insufficient stock', async () => {
    const product = mockProduct({ stock: 1 })
    prisma.cart.findFirst.mockResolvedValue(mockCart({ CartItem: [] }))
    prisma.product.findUnique.mockResolvedValue(product)

    await expect(cartService.addItem({ userId: 'user-123' }, { productId: 'prod-123', quantity: 5 }))
      .rejects.toThrow('Insufficient stock')
  })

  test('increments quantity for existing item', async () => {
    const product = mockProduct({ stock: 10 })
    const existingItem = mockCartItem({ quantity: 2 })
    prisma.cart.findFirst.mockResolvedValue(mockCart({ CartItem: [existingItem] }))
    prisma.product.findUnique.mockResolvedValue(product)
    prisma.cartItem.update.mockResolvedValue({ ...existingItem, quantity: 5 })
    prisma.cartItem.findMany.mockResolvedValue([{ ...existingItem, quantity: 5 }])
    prisma.cart.update.mockResolvedValue(mockCart())

    await cartService.addItem({ userId: 'user-123' }, { productId: 'prod-123', quantity: 3, size: 'M', color: 'Red' })

    expect(prisma.cartItem.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { quantity: 5 } })
    )
  })

  test('rejects missing productId', async () => {
    await expect(cartService.addItem({ userId: 'user-123' }, { quantity: 1 }))
      .rejects.toThrow('productId is required')
  })

  test('rejects invalid quantity', async () => {
    await expect(cartService.addItem({ userId: 'user-123' }, { productId: 'prod-1', quantity: -1 }))
      .rejects.toThrow('quantity must be a positive integer')
  })

  test('defaults quantity to 1 when not provided', async () => {
    const product = mockProduct()
    prisma.cart.findFirst.mockResolvedValue(mockCart({ CartItem: [] }))
    prisma.product.findUnique.mockResolvedValue(product)
    prisma.cartItem.create.mockResolvedValue(mockCartItem())
    prisma.cartItem.findMany.mockResolvedValue([mockCartItem()])
    prisma.cart.update.mockResolvedValue(mockCart())

    await cartService.addItem({ userId: 'user-123' }, { productId: 'prod-123' })

    expect(prisma.cartItem.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ quantity: 1 }) })
    )
  })

  test('rejects invalid size type', async () => {
    await expect(cartService.addItem({ userId: 'user-123' }, { productId: 'prod-1', size: 123 }))
      .rejects.toThrow('size must be a string')
  })
})

describe('cart.service — updateItem', () => {
  const cartService = require('../../../src/services/cart.service')

  test('updates item quantity successfully', async () => {
    prisma.cart.findFirst.mockResolvedValue(mockCart())
    prisma.product.findUnique.mockResolvedValue(mockProduct({ stock: 10 }))
    prisma.cartItem.update.mockResolvedValue(mockCartItem({ quantity: 3 }))
    prisma.cartItem.findUnique.mockResolvedValue(mockCartItem({ quantity: 3 }))
    prisma.cartItem.findMany.mockResolvedValue([mockCartItem({ quantity: 3 })])
    prisma.cart.update.mockResolvedValue(mockCart())

    const result = await cartService.updateItem({ userId: 'user-123' }, 'ci-test-item', { quantity: 3 })

    expect(result.quantity).toBe(3)
  })

  test('rejects item not in cart', async () => {
    prisma.cart.findFirst.mockResolvedValue(mockCart({ CartItem: [] }))

    await expect(cartService.updateItem({ userId: 'user-123' }, 'ci-nonexistent', { quantity: 1 }))
      .rejects.toThrow('Cart item not found')
  })

  test('rejects insufficient stock on update', async () => {
    prisma.cart.findFirst.mockResolvedValue(mockCart())
    prisma.product.findUnique.mockResolvedValue(mockProduct({ stock: 1 }))

    await expect(cartService.updateItem({ userId: 'user-123' }, 'ci-test-item', { quantity: 10 }))
      .rejects.toThrow('Insufficient stock')
  })

  test('rejects invalid quantity', async () => {
    await expect(cartService.updateItem({ userId: 'user-123' }, 'ci-test-item', { quantity: 0 }))
      .rejects.toThrow('quantity must be a positive integer')
  })
})

describe('cart.service — removeItem', () => {
  const cartService = require('../../../src/services/cart.service')

  test('removes item successfully', async () => {
    prisma.cart.findFirst.mockResolvedValue(mockCart())
    prisma.cartItem.delete.mockResolvedValue(mockCartItem())
    prisma.cartItem.findMany.mockResolvedValue([])
    prisma.cart.update.mockResolvedValue(mockCart())

    const result = await cartService.removeItem({ userId: 'user-123' }, 'ci-test-item')

    expect(result.message).toBe('Item removed')
  })

  test('rejects removing nonexistent item', async () => {
    prisma.cart.findFirst.mockResolvedValue(mockCart({ CartItem: [] }))

    await expect(cartService.removeItem({ userId: 'user-123' }, 'ci-nonexistent'))
      .rejects.toThrow('Cart item not found')
  })
})

describe('cart.service — mergeGuestCart', () => {
  const cartService = require('../../../src/services/cart.service')

  test('merges guest cart into user cart', async () => {
    const guestCart = mockCart({
      id: 'cart-guest',
      userId: null,
      guestId: 'guest-abc',
      CartItem: [mockCartItem({ id: 'ci-guest-1', productId: 'prod-guest' })],
    })
    const userCart = mockCart({
      id: 'cart-user',
      userId: 'user-123',
      CartItem: [],
    })

    prisma.cart.findFirst.mockResolvedValueOnce(guestCart).mockResolvedValueOnce(null)
    prisma.cart.findFirst.mockResolvedValueOnce(userCart)
    prisma.cartItem.findMany.mockResolvedValue([])

    prisma.$transaction.mockImplementation((cb) => {
      const tx = {
        cartItem: {
          update: jest.fn(),
          create: jest.fn(),
          deleteMany: jest.fn(),
          findMany: jest.fn().mockResolvedValue([]),
        },
        cart: {
          delete: jest.fn(),
          update: jest.fn(),
        },
      }
      return Promise.resolve(cb(tx))
    })

    await cartService.mergeGuestCart('user-123', 'guest-abc')

    expect(prisma.cart.findFirst).toHaveBeenCalled()
  })

  test('does nothing when guest cart is empty', async () => {
    prisma.cart.findFirst.mockResolvedValue(null)

    await cartService.mergeGuestCart('user-123', 'guest-empty')

    expect(prisma.$transaction).not.toHaveBeenCalled()
  })
})
