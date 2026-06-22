const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockCategory, mockProduct } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())
jest.mock('crypto')

const prisma = require('../../../src/db/prisma')
const crypto = require('crypto')

beforeEach(() => {
  jest.clearAllMocks()
  crypto.randomUUID.mockReturnValue('mock-uuid')
})

describe('categories.service — getAll', () => {
  const categoriesService = require('../../../src/services/categories.service')

  test('returns visible categories sorted by name', async () => {
    const cats = [mockCategory({ name: 'Alpha' }), mockCategory({ name: 'Beta' })]
    prisma.category.findMany.mockResolvedValue(cats)

    const result = await categoriesService.getAll()

    expect(result).toHaveLength(2)
    expect(prisma.category.findMany).toHaveBeenCalledWith({
      where: { isVisible: true },
      orderBy: { name: 'asc' },
    })
  })

  test('returns empty array when no categories', async () => {
    prisma.category.findMany.mockResolvedValue([])

    const result = await categoriesService.getAll()

    expect(result).toEqual([])
  })
})

describe('categories.service — getBySlug', () => {
  const categoriesService = require('../../../src/services/categories.service')

  test('returns category by slug', async () => {
    prisma.category.findUnique.mockResolvedValue(mockCategory())

    const result = await categoriesService.getBySlug('test-category')

    expect(result.slug).toBe('test-category')
    expect(prisma.category.findUnique).toHaveBeenCalledWith({ where: { slug: 'test-category' } })
  })

  test('returns null for nonexistent slug', async () => {
    prisma.category.findUnique.mockResolvedValue(null)

    const result = await categoriesService.getBySlug('nonexistent')

    expect(result).toBeNull()
  })
})

describe('categories.service — getWithProductCount', () => {
  const categoriesService = require('../../../src/services/categories.service')

  test('returns categories with product counts', async () => {
    prisma.category.findMany.mockResolvedValue([
      mockCategory({ id: 'cat-1', name: 'Shoes' }),
      mockCategory({ id: 'cat-2', name: 'Hats' }),
    ])
    prisma.product.groupBy.mockResolvedValue([
      { categoryId: 'cat-1', _count: 5 },
    ])

    const result = await categoriesService.getWithProductCount()

    expect(result).toHaveLength(2)
    expect(result[0].productCount).toBe(5)
    expect(result[1].productCount).toBe(0)
  })

  test('returns empty array when no categories exist', async () => {
    prisma.category.findMany.mockResolvedValue([])
    prisma.product.groupBy.mockResolvedValue([])

    const result = await categoriesService.getWithProductCount()

    expect(result).toEqual([])
  })
})

describe('categories.service — createCategory', () => {
  const categoriesService = require('../../../src/services/categories.service')

  test('creates category successfully', async () => {
    const data = { name: 'New Cat', slug: 'new-cat' }
    prisma.category.create.mockResolvedValue(mockCategory({ name: 'New Cat', slug: 'new-cat' }))

    const result = await categoriesService.createCategory(data)

    expect(result.name).toBe('New Cat')
    expect(prisma.category.create).toHaveBeenCalled()
  })

  test('creates category with optional fields', async () => {
    const data = { name: 'New Cat', slug: 'new-cat', imageUrl: '/img.jpg', parentId: 'cat-1', iconClass: 'icon-star' }
    prisma.category.create.mockResolvedValue(mockCategory(data))

    const result = await categoriesService.createCategory(data)

    expect(result.parentId).toBe('cat-1')
  })

  test('throws when name is missing', async () => {
    await expect(categoriesService.createCategory({ slug: 'new-cat' }))
      .rejects.toThrow('Category name is required')
  })

  test('throws when name is empty string', async () => {
    await expect(categoriesService.createCategory({ name: '', slug: 'new-cat' }))
      .rejects.toThrow('Category name is required')
  })

  test('throws when slug is missing', async () => {
    await expect(categoriesService.createCategory({ name: 'New Cat' }))
      .rejects.toThrow('Category slug is required')
  })
})
