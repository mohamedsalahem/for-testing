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
  const [influencers, trends, featuredProducts, clothesProducts] = await Promise.all([
    prisma.influencer.findMany(),
    prisma.trend.findMany(),
    prisma.product.findMany({
      where: { isVisible: true },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { Brand: true, ProductImage: { take: 1, orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.product.findMany({
      where: { isVisible: true, categoryId: 'cat-clothes' },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { Brand: true, ProductImage: { take: 1, orderBy: { sortOrder: 'asc' } } },
    }),
  ])

  return {
    influencers,
    trends,
    products: featuredProducts.map(mapProduct),
    clothes: clothesProducts.map(mapProduct),
  }
}

async function getBrands() {
  const [brands, homeBrands] = await Promise.all([
    prisma.brand.findMany({
      where: { isVisible: true },
      orderBy: { name: 'asc' },
    }),
    prisma.homeBrand.findMany({
      orderBy: { sortOrder: 'asc' },
    }),
  ])
  return { brands, brands2: homeBrands }
}

async function getBanners() {
  return prisma.banner.findMany({
    orderBy: { sortOrder: 'asc' },
  })
}

async function getTrends() {
  return prisma.trend.findMany()
}

module.exports = { getCarousels, getBrands, getBanners, getTrends }
