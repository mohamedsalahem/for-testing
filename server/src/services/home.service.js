const prisma = require('../db/prisma')

function mapProduct(p) {
  return {
    id: p.id,
    name: p.name,
    brandName: p.Brand ? p.Brand.name : null,
    image: p.ProductImage && p.ProductImage[0] ? p.ProductImage[0].url : null,
    price: p.price,
    slug: p.slug,
  }
}

async function getCarousels() {
  const clothesCategory = await prisma.category.findFirst({
    where: { slug: { contains: 'cloth' } },
    select: { id: true },
  })

  const [influencers, trends, featuredProducts, clothesProducts] = await Promise.all([
    prisma.influencer.findMany(),
    prisma.trend.findMany(),
    prisma.product.findMany({
      where: { isVisible: true },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, name: true, slug: true, price: true, Brand: { select: { name: true } }, ProductImage: { take: 1, orderBy: { sortOrder: 'asc' }, select: { url: true } } },
    }),
    clothesCategory
      ? prisma.product.findMany({
          where: { isVisible: true, categoryId: clothesCategory.id },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: { id: true, name: true, slug: true, price: true, Brand: { select: { name: true } }, ProductImage: { take: 1, orderBy: { sortOrder: 'asc' }, select: { url: true } } },
        })
      : Promise.resolve([]),
  ])

  return {
    influencers,
    trends,
    products: featuredProducts.map(mapProduct),
    clothes: clothesProducts.map(mapProduct),
  }
}

async function getBrands({ page = 1, limit = 20 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(100, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const [brands, homeBrands] = await Promise.all([
    prisma.brand.findMany({
      where: { isVisible: true },
      orderBy: { name: 'asc' },
      skip,
      take: limit,
    }),
    prisma.homeBrand.findMany({
      orderBy: { sortOrder: 'asc' },
    }),
  ])
  return { brands, brands2: homeBrands }
}

async function getBanners({ page = 1, limit = 20 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(100, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  return prisma.banner.findMany({
    orderBy: { sortOrder: 'asc' },
    skip,
    take: limit,
  })
}

async function getTrends({ page = 1, limit = 10 } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(100, Math.max(1, parseInt(limit) || 10))
  const skip = (page - 1) * limit

  return prisma.trend.findMany({
    skip,
    take: limit,
  })
}

async function getInfluencers() {
  return prisma.influencer.findMany({
    orderBy: { sortOrder: 'asc' },
  })
}

module.exports = { getCarousels, getBrands, getBanners, getTrends, getInfluencers }
