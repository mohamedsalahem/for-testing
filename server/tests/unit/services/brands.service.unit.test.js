const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockBrand } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid')
})

describe('brands.service — getAllBrands', () => {
  const brandsService = require('../../../src/services/brands.service')

  test('returns visible brands sorted by name', async () => {
    const brands = [mockBrand({ name: 'Alpha' }), mockBrand({ name: 'Beta' })]
    prisma.brand.findMany.mockResolvedValue(brands)

    const result = await brandsService.getAllBrands()

    expect(result).toHaveLength(2)
    expect(prisma.brand.findMany).toHaveBeenCalledWith({
      where: { isVisible: true },
      orderBy: { name: 'asc' },
    })
  })

  test('returns empty array when no brands', async () => {
    prisma.brand.findMany.mockResolvedValue([])

    const result = await brandsService.getAllBrands()

    expect(result).toEqual([])
  })
})

describe('brands.service — getFeaturedBrands', () => {
  const brandsService = require('../../../src/services/brands.service')

  test('returns first 8 visible brands', async () => {
    const brands = Array.from({ length: 10 }, (_, i) => mockBrand({ id: `brand-${i}`, name: `Brand ${i}` }))
    prisma.brand.findMany.mockResolvedValue(brands.slice(0, 8))

    const result = await brandsService.getFeaturedBrands()

    expect(result).toHaveLength(8)
    expect(prisma.brand.findMany).toHaveBeenCalledWith({
      where: { isVisible: true },
      orderBy: { name: 'asc' },
      take: 8,
    })
  })

  test('returns fewer when less than 8 brands exist', async () => {
    prisma.brand.findMany.mockResolvedValue([mockBrand()])

    const result = await brandsService.getFeaturedBrands()

    expect(result).toHaveLength(1)
  })
})

describe('brands.service — getBrandBySlug', () => {
  const brandsService = require('../../../src/services/brands.service')

  test('returns brand by slug', async () => {
    prisma.brand.findUnique.mockResolvedValue(mockBrand())

    const result = await brandsService.getBrandBySlug('test-brand')

    expect(result.slug).toBe('test-brand')
    expect(prisma.brand.findUnique).toHaveBeenCalledWith({ where: { slug: 'test-brand' } })
  })

  test('returns null for nonexistent slug', async () => {
    prisma.brand.findUnique.mockResolvedValue(null)

    const result = await brandsService.getBrandBySlug('nonexistent')

    expect(result).toBeNull()
  })
})

describe('brands.service — getBrandsBySegment', () => {
  const brandsService = require('../../../src/services/brands.service')

  test('returns all visible brands when no segment', async () => {
    prisma.brand.findMany.mockResolvedValue([mockBrand()])

    const result = await brandsService.getBrandsBySegment()

    expect(result).toHaveLength(1)
    expect(prisma.brand.findMany).toHaveBeenCalledWith({
      where: { isVisible: true },
      orderBy: { name: 'asc' },
    })
  })

  test('filters by women segment', async () => {
    prisma.brand.findMany.mockResolvedValue([mockBrand()])

    const result = await brandsService.getBrandsBySegment('women')

    expect(result).toHaveLength(1)
    const callArgs = prisma.brand.findMany.mock.calls[0][0]
    expect(callArgs.where.Product.some.gender).toBe('women')
  })

  test('filters by men segment', async () => {
    prisma.brand.findMany.mockResolvedValue([mockBrand()])

    const result = await brandsService.getBrandsBySegment('men')

    expect(result).toHaveLength(1)
    const callArgs = prisma.brand.findMany.mock.calls[0][0]
    expect(callArgs.where.Product.some.gender).toBe('men')
  })

  test('returns empty for unrecognized segment treating as all', async () => {
    prisma.brand.findMany.mockResolvedValue([mockBrand()])

    const result = await brandsService.getBrandsBySegment('unknown')

    expect(result).toHaveLength(1)
    const callArgs = prisma.brand.findMany.mock.calls[0][0]
    expect(callArgs.where.Product).toBeUndefined()
  })
})

describe('brands.service — createBrand', () => {
  const brandsService = require('../../../src/services/brands.service')

  test('creates brand successfully', async () => {
    const data = { name: 'New Brand', slug: 'new-brand' }
    prisma.brand.create.mockResolvedValue(mockBrand({ name: 'New Brand', slug: 'new-brand' }))

    const result = await brandsService.createBrand(data)

    expect(result.name).toBe('New Brand')
    expect(prisma.brand.create).toHaveBeenCalled()
  })

  test('creates brand with optional fields', async () => {
    const data = { name: 'New Brand', slug: 'new-brand', logoUrl: '/logo.png', isFeatured: true, description: 'desc' }
    prisma.brand.create.mockResolvedValue(mockBrand(data))

    const result = await brandsService.createBrand(data)

    expect(result.isFeatured).toBe(true)
  })

  test('throws when name is missing', async () => {
    await expect(brandsService.createBrand({ slug: 'new-brand' }))
      .rejects.toThrow('Brand name is required')
  })

  test('throws when name is empty string', async () => {
    await expect(brandsService.createBrand({ name: '', slug: 'new-brand' }))
      .rejects.toThrow('Brand name is required')
  })

  test('throws when slug is missing', async () => {
    await expect(brandsService.createBrand({ name: 'New Brand' }))
      .rejects.toThrow('Brand slug is required')
  })

  test('throws when name is not a string', async () => {
    await expect(brandsService.createBrand({ name: 123, slug: 'new-brand' }))
      .rejects.toThrow('Brand name is required')
  })
})
