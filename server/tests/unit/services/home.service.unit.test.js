const { mockCreatePrisma, mockProduct, mockInfluencer, mockTrend, mockBrand, mockHomeBrand, mockBanner } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())

const prisma = require('../../../src/db/prisma')

beforeEach(() => {
  jest.clearAllMocks()
})

describe('home.service — getCarousels', () => {
  const homeService = require('../../../src/services/home.service')

  test('returns influencers, trends, featured products, and clothes', async () => {
    prisma.influencer.findMany.mockResolvedValue([mockInfluencer()])
    prisma.trend.findMany.mockResolvedValue([mockTrend()])
    prisma.product.findMany.mockResolvedValueOnce([mockProduct()]).mockResolvedValueOnce([mockProduct({ id: 'prod-clothes', categoryId: 'cat-clothes' })])

    const result = await homeService.getCarousels()

    expect(result.influencers).toHaveLength(1)
    expect(result.trends).toHaveLength(1)
    expect(result.products).toHaveLength(1)
    expect(result.clothes).toHaveLength(1)
  })

  test('maps product fields correctly', async () => {
    const product = mockProduct({ id: 'p1', name: 'Shoe', price: 49.99, slug: 'shoe', Brand: { name: 'Nike' }, ProductImage: [{ url: '/img.jpg' }] })
    prisma.influencer.findMany.mockResolvedValue([])
    prisma.trend.findMany.mockResolvedValue([])
    prisma.product.findMany.mockResolvedValueOnce([product]).mockResolvedValueOnce([])

    const result = await homeService.getCarousels()

    expect(result.products[0]).toEqual({
      id: 'p1',
      name: 'Shoe',
      brandName: 'Nike',
      image: '/img.jpg',
      price: 49.99,
      slug: 'shoe',
    })
  })

  test('handles empty carousels gracefully', async () => {
    prisma.influencer.findMany.mockResolvedValue([])
    prisma.trend.findMany.mockResolvedValue([])
    prisma.product.findMany.mockResolvedValueOnce([]).mockResolvedValueOnce([])

    const result = await homeService.getCarousels()

    expect(result.influencers).toEqual([])
    expect(result.trends).toEqual([])
    expect(result.products).toEqual([])
    expect(result.clothes).toEqual([])
  })

  test('limits featured products to 10', async () => {
    prisma.influencer.findMany.mockResolvedValue([])
    prisma.trend.findMany.mockResolvedValue([])
    prisma.product.findMany.mockResolvedValueOnce([mockProduct()]).mockResolvedValueOnce([])

    await homeService.getCarousels()

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 10 })
    )
  })
})

describe('home.service — getBrands', () => {
  const homeService = require('../../../src/services/home.service')

  test('returns brands and home brands', async () => {
    prisma.brand.findMany.mockResolvedValue([mockBrand()])
    prisma.homeBrand.findMany.mockResolvedValue([mockHomeBrand()])

    const result = await homeService.getBrands()

    expect(result.brands).toHaveLength(1)
    expect(result.brands2).toHaveLength(1)
  })

  test('returns empty arrays when no brands', async () => {
    prisma.brand.findMany.mockResolvedValue([])
    prisma.homeBrand.findMany.mockResolvedValue([])

    const result = await homeService.getBrands()

    expect(result.brands).toEqual([])
    expect(result.brands2).toEqual([])
  })

  test('sorts home brands by sortOrder', async () => {
    prisma.brand.findMany.mockResolvedValue([])
    prisma.homeBrand.findMany.mockResolvedValue([])

    await homeService.getBrands()

    expect(prisma.homeBrand.findMany).toHaveBeenCalledWith({
      orderBy: { sortOrder: 'asc' },
    })
  })
})

describe('home.service — getBanners', () => {
  const homeService = require('../../../src/services/home.service')

  test('returns banners sorted by sortOrder', async () => {
    prisma.banner.findMany.mockResolvedValue([mockBanner({ sortOrder: 1 }), mockBanner({ sortOrder: 2 })])

    const result = await homeService.getBanners()

    expect(result).toHaveLength(2)
    expect(prisma.banner.findMany).toHaveBeenCalledWith({
      orderBy: { sortOrder: 'asc' },
    })
  })

  test('returns empty array when no banners', async () => {
    prisma.banner.findMany.mockResolvedValue([])

    const result = await homeService.getBanners()

    expect(result).toEqual([])
  })
})

describe('home.service — getTrends', () => {
  const homeService = require('../../../src/services/home.service')

  test('returns all trends', async () => {
    prisma.trend.findMany.mockResolvedValue([mockTrend()])

    const result = await homeService.getTrends()

    expect(result).toHaveLength(1)
  })

  test('returns empty array when no trends', async () => {
    prisma.trend.findMany.mockResolvedValue([])

    const result = await homeService.getTrends()

    expect(result).toEqual([])
  })
})
