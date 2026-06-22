const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockProduct } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid-val')
})

describe('products.service — getProducts', () => {
  const productsService = require('../../../src/services/products.service')

  test('returns paginated products', async () => {
    prisma.product.findMany.mockResolvedValue([mockProduct()])
    prisma.product.count.mockResolvedValue(1)

    const result = await productsService.getProducts({ page: '1', limit: '20' })

    expect(result.products).toHaveLength(1)
    expect(result.total).toBe(1)
    expect(result.page).toBe(1)
    expect(result.limit).toBe(20)
  })

  test('applies search filter with name priority', async () => {
    const nameMatch = mockProduct({ id: 'p1', name: 'Blue Shoes' })
    const otherMatch = mockProduct({ id: 'p2', name: 'Something Else', description: 'blue color' })

    prisma.product.findMany
      .mockResolvedValueOnce([nameMatch])
      .mockResolvedValueOnce([otherMatch])
      .mockResolvedValue([nameMatch, otherMatch])

    const result = await productsService.getProducts({ search: 'blue' })

    expect(result.products).toHaveLength(2)
    expect(result.products[0].id).toBe('p1')
    expect(result.products[1].id).toBe('p2')
  })

  test('applies gender filter', async () => {
    prisma.product.findMany.mockResolvedValue([mockProduct({ gender: 'male' })])
    prisma.product.count.mockResolvedValue(1)

    const result = await productsService.getProducts({ gender: 'male' })

    expect(result.products).toHaveLength(1)
    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ gender: 'male' }),
      })
    )
  })

  test('applies price range filter', async () => {
    prisma.product.findMany.mockResolvedValue([])
    prisma.product.count.mockResolvedValue(0)

    await productsService.getProducts({ minPrice: '10', maxPrice: '100' })

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          price: expect.objectContaining({ gte: 10, lte: 100 }),
        }),
      })
    )
  })

  test('applies sort order', async () => {
    prisma.product.findMany.mockResolvedValue([])
    prisma.product.count.mockResolvedValue(0)

    await productsService.getProducts({ sort: 'price_asc' })

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { price: 'asc' } })
    )
  })

  test('applies isNew and isEco filters', async () => {
    prisma.product.findMany.mockResolvedValue([])
    prisma.product.count.mockResolvedValue(0)

    await productsService.getProducts({ isNew: 'true', isEco: 'true' })

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ isNew: true, isEco: true }),
      })
    )
  })

  test('handles empty results', async () => {
    prisma.product.findMany.mockResolvedValue([])
    prisma.product.count.mockResolvedValue(0)

    const result = await productsService.getProducts({ page: '1', limit: '20' })

    expect(result.products).toHaveLength(0)
    expect(result.total).toBe(0)
  })
})

describe('products.service — getProductById', () => {
  const productsService = require('../../../src/services/products.service')

  test('returns product by id', async () => {
    prisma.product.findUnique.mockResolvedValue(mockProduct())

    const result = await productsService.getProductById('prod-123')

    expect(result.id).toBe('prod-123')
    expect(result.name).toBe('Test Product')
  })

  test('returns null for nonexistent product', async () => {
    prisma.product.findUnique.mockResolvedValue(null)

    const result = await productsService.getProductById('nonexistent')

    expect(result).toBeNull()
  })
})

describe('products.service — getProductBySlug', () => {
  const productsService = require('../../../src/services/products.service')

  test('returns product by slug', async () => {
    prisma.product.findUnique.mockResolvedValue(mockProduct())

    const result = await productsService.getProductBySlug('test-product')

    expect(result.slug).toBe('test-product')
  })
})

describe('products.service — getFeaturedProducts', () => {
  const productsService = require('../../../src/services/products.service')

  test('returns featured products', async () => {
    prisma.product.findMany.mockResolvedValue([mockProduct()])

    const result = await productsService.getFeaturedProducts()

    expect(result).toHaveLength(1)
    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 12 })
    )
  })
})

describe('products.service — getFilters', () => {
  const productsService = require('../../../src/services/products.service')

  test('returns filter data with categories, brands, genders', async () => {
    prisma.product.groupBy
      .mockResolvedValueOnce([{ categoryId: 'cat-1', _count: 5 }])
      .mockResolvedValueOnce([{ brandId: 'brand-1', _count: 3 }])
      .mockResolvedValueOnce([{ gender: 'male', _count: 8 }])

    prisma.category.findMany.mockResolvedValue([{ id: 'cat-1', name: 'Shoes', slug: 'shoes' }])
    prisma.brand.findMany.mockResolvedValue([{ id: 'brand-1', name: 'Nike' }])

    const result = await productsService.getFilters()

    expect(result.categories).toHaveLength(1)
    expect(result.brands).toHaveLength(1)
    expect(result.genders).toHaveLength(1)
    expect(result.categories[0].label).toBe('Shoes')
  })
})

describe('products.service — createProduct', () => {
  const productsService = require('../../../src/services/products.service')

  test('creates product successfully', async () => {
    const productData = {
      name: 'New Product',
      slug: 'new-product',
      price: 49.99,
      brandId: 'brand-1',
      categoryId: 'cat-1',
    }
    prisma.product.create.mockResolvedValue(mockProduct({ name: 'New Product' }))

    const result = await productsService.createProduct(productData)

    expect(result.name).toBe('New Product')
    expect(prisma.product.create).toHaveBeenCalled()
  })

  test('rejects missing name', async () => {
    await expect(productsService.createProduct({ price: 10, brandId: 'b1', categoryId: 'c1' }))
      .rejects.toThrow('Product name is required')
  })

  test('rejects missing brandId', async () => {
    await expect(productsService.createProduct({ name: 'Test', price: 10, categoryId: 'c1' }))
      .rejects.toThrow('brandId is required')
  })

  test('rejects invalid price', async () => {
    await expect(productsService.createProduct({ name: 'Test', price: -5, brandId: 'b1', categoryId: 'c1' }))
      .rejects.toThrow('Price must be a positive number')
  })
})

describe('products.service — updateProduct', () => {
  const productsService = require('../../../src/services/products.service')

  test('updates product successfully', async () => {
    prisma.product.update.mockResolvedValue(mockProduct({ name: 'Updated' }))

    const result = await productsService.updateProduct('prod-123', { name: 'Updated' })

    expect(result.name).toBe('Updated')
    expect(prisma.product.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'prod-123' } })
    )
  })

  test('rejects empty name on update', async () => {
    await expect(productsService.updateProduct('prod-123', { name: '' }))
      .rejects.toThrow('Product name cannot be empty')
  })
})

describe('products.service — deleteProduct', () => {
  const productsService = require('../../../src/services/products.service')

  test('soft-deletes product', async () => {
    prisma.product.findUnique.mockResolvedValue(mockProduct())
    prisma.product.update.mockResolvedValue({ ...mockProduct(), deletedAt: new Date() })

    const result = await productsService.deleteProduct('prod-123')

    expect(result.message).toBe('Product soft-deleted')
    expect(prisma.product.findUnique).toHaveBeenCalledWith({ where: { id: 'prod-123' } })
    expect(prisma.product.update).toHaveBeenCalled()
  })

  test('throws when product not found', async () => {
    prisma.product.findUnique.mockResolvedValue(null)

    await expect(productsService.deleteProduct('nonexistent')).rejects.toThrow('Product not found')
  })
})

describe('products.service — getRelatedProducts', () => {
  const productsService = require('../../../src/services/products.service')

  test('returns related products by category/brand', async () => {
    prisma.product.findUnique.mockResolvedValue(mockProduct())
    prisma.product.findMany.mockResolvedValue([mockProduct({ id: 'related-1' })])

    const result = await productsService.getRelatedProducts('prod-123')

    expect(result).toHaveLength(1)
    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 8 })
    )
  })

  test('returns empty array when product not found', async () => {
    prisma.product.findUnique.mockResolvedValue(null)

    const result = await productsService.getRelatedProducts('nonexistent')

    expect(result).toEqual([])
  })
})
