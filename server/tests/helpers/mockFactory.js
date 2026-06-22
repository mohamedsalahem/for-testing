function mockCreatePrisma() {
  const model = () => ({
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    updateMany: jest.fn(),
    deleteMany: jest.fn(),
    groupBy: jest.fn(),
    aggregate: jest.fn(),
  })

  const txModel = () => ({
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    updateMany: jest.fn(),
    deleteMany: jest.fn(),
  })

  function createTxProxy() {
    return {
      product: txModel(),
      cart: txModel(),
      cartItem: txModel(),
      order: txModel(),
      orderItem: txModel(),
      notification: txModel(),
      idempotencyRecord: txModel(),
      user: txModel(),
      refreshToken: txModel(),
      passwordResetToken: txModel(),
      review: txModel(),
      returnRequest: txModel(),
      $queryRaw: jest.fn().mockResolvedValue([{ id: 'mock-cart-id' }]),
    }
  }

  const prisma = {
    product: model(),
    cart: model(),
    cartItem: model(),
    order: model(),
    orderItem: model(),
    user: model(),
    category: model(),
    brand: model(),
    banner: model(),
    influencer: model(),
    trend: model(),
    homeBrand: model(),
    notification: model(),
    refreshToken: model(),
    coupon: model(),
    giftCard: model(),
    address: model(),
    review: model(),
    newsletter: model(),
    page: model(),
    passwordResetToken: model(),
    returnRequest: model(),
    idempotencyRecord: model(),
    productImage: model(),
    wishlistItem: model(),
    $transaction: jest.fn(),
  }

  prisma.$transaction.mockImplementation((cb) => {
    if (typeof cb === 'function') {
      return Promise.resolve(cb(createTxProxy()))
    }
    return Promise.resolve(cb)
  })

  return prisma
}

function mockUser(overrides = {}) {
  return {
    id: 'user-test-001',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    password: '$2b$10$hashedpassword',
    role: 'customer',
    isGuest: false,
    gender: 'male',
    address: '123 Test St',
    googleId: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockCartItem(overrides = {}) {
  return {
    id: 'ci-test-item',
    cartId: 'cart-123',
    productId: 'prod-123',
    productName: 'Test Product',
    productImage: 'http://example.com/img.jpg',
    brandName: 'Test Brand',
    size: 'M',
    color: 'Red',
    quantity: 2,
    unitPrice: 29.99,
    ...overrides,
  }
}

function mockCart(overrides = {}) {
  return {
    id: 'cart-123',
    userId: 'user-123',
    guestId: null,
    subtotal: 59.98,
    shipping: 5.99,
    total: 65.97,
    couponCode: null,
    discount: 0,
    CartItem: [mockCartItem()],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockProduct(overrides = {}) {
  return {
    id: 'prod-123',
    name: 'Test Product',
    slug: 'test-product',
    description: 'A test product',
    price: 29.99,
    compareAtPrice: 39.99,
    isVisible: true,
    gender: 'male',
    isNew: false,
    isEco: false,
    stock: 50,
    color: 'Red',
    size: 'M',
    brandId: 'brand-123',
    categoryId: 'cat-123',
    Brand: { id: 'brand-123', name: 'Test Brand', slug: 'test-brand' },
    Category: { id: 'cat-123', name: 'Test Category', slug: 'test-category' },
    ProductImage: [
      { id: 'img-1', url: 'http://example.com/img.jpg', alt: 'Test', sortOrder: 0, productId: 'prod-123' },
    ],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockOrder(overrides = {}) {
  return {
    id: 'order-123',
    userId: 'user-123',
    subtotal: 59.98,
    shipping: 5.99,
    total: 65.97,
    status: 'pending',
    shippingAddress: '123 Test St, Test City',
    paymentMethod: 'card',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    OrderItem: [mockCartItem()],
    User: { id: 'user-123', email: 'test@example.com', firstName: 'John', lastName: 'Doe' },
    ...overrides,
  }
}

function mockOrderItem(overrides = {}) {
  return {
    id: 'oi-123',
    orderId: 'order-123',
    productId: 'prod-123',
    productName: 'Test Product',
    productImage: 'http://example.com/img.jpg',
    brandName: 'Test Brand',
    quantity: 2,
    unitPrice: 29.99,
    totalPrice: 59.98,
    ...overrides,
  }
}

function mockReview(overrides = {}) {
  return {
    id: 'rev-test-001',
    userId: 'user-123',
    productId: 'prod-123',
    rating: 5,
    comment: 'Great product!',
    createdAt: new Date('2024-01-01'),
    User: { id: 'user-123', firstName: 'John', lastName: 'Doe' },
    ...overrides,
  }
}

function mockCoupon(overrides = {}) {
  return {
    id: 'coup-123',
    code: 'SAVE20',
    type: 'percentage',
    value: 20,
    expiresAt: new Date('2030-01-01'),
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockReturnRequest(overrides = {}) {
  return {
    id: 'ret-test-001',
    orderId: 'order-123',
    userId: 'user-123',
    reason: 'Item arrived damaged',
    status: 'pending',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockPage(overrides = {}) {
  return {
    id: 'page-123',
    title: 'About Us',
    slug: 'about-us',
    content: '<p>About our company</p>',
    isPublished: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockAddress(overrides = {}) {
  return {
    id: 'addr-test-001',
    userId: 'user-123',
    fullName: 'John Doe',
    city: 'Test City',
    street: '123 Test St',
    phone: '+1234567890',
    isDefault: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockBrand(overrides = {}) {
  return {
    id: 'brand-123',
    name: 'Test Brand',
    slug: 'test-brand',
    logoUrl: 'http://example.com/logo.png',
    isVisible: true,
    isFeatured: false,
    heroImage: null,
    description: 'A test brand',
    image: null,
    link: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockCategory(overrides = {}) {
  return {
    id: 'cat-123',
    name: 'Test Category',
    slug: 'test-category',
    imageUrl: null,
    isVisible: true,
    parentId: null,
    iconClass: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockGiftCard(overrides = {}) {
  return {
    id: 'gc-123',
    code: 'GIFT-1234',
    balance: 50.00,
    isRedeemed: false,
    expiresAt: new Date('2030-01-01'),
    createdAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockTrend(overrides = {}) {
  return {
    id: 'trend-123',
    name: 'Test Trend',
    slug: 'test-trend',
    imageUrl: 'http://example.com/trend.jpg',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockInfluencer(overrides = {}) {
  return {
    id: 'inf-123',
    name: 'Test Influencer',
    slug: 'test-influencer',
    imageUrl: 'http://example.com/inf.jpg',
    link: 'http://example.com',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockBanner(overrides = {}) {
  return {
    id: 'banner-123',
    title: 'Test Banner',
    imageUrl: '/images/banner.jpg',
    link: '/some-link',
    sortOrder: 1,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockHomeBrand(overrides = {}) {
  return {
    id: 'hb-123',
    name: 'Home Brand',
    imageUrl: '/images/hb.jpg',
    link: '/brands/test',
    sortOrder: 1,
    createdAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockWishlistItem(overrides = {}) {
  return {
    id: 'wi-user-123-prod-123',
    userId: 'user-123',
    productId: 'prod-123',
    Product: {
      id: 'prod-123',
      name: 'Test Product',
      slug: 'test-product',
      price: 29.99,
      Brand: { name: 'Test Brand' },
      ProductImage: [{ url: 'http://example.com/img.jpg' }],
    },
    createdAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockNotification(overrides = {}) {
  return {
    id: 'notif-test-001',
    userId: 'user-123',
    type: 'order_confirmation',
    title: 'Order Confirmed',
    message: 'Your order has been placed',
    orderId: 'order-123',
    createdAt: new Date('2024-01-01'),
    ...overrides,
  }
}

function mockOrderAgg(overrides = {}) {
  return {
    _sum: { total: 1500.00 },
    ...overrides,
  }
}

module.exports = {
  mockCreatePrisma,
  mockUser,
  mockCartItem,
  mockCart,
  mockProduct,
  mockOrder,
  mockOrderItem,
  mockReview,
  mockCoupon,
  mockReturnRequest,
  mockPage,
  mockAddress,
  mockBrand,
  mockCategory,
  mockGiftCard,
  mockTrend,
  mockInfluencer,
  mockBanner,
  mockHomeBrand,
  mockWishlistItem,
  mockNotification,
  mockOrderAgg,
}
