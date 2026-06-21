const express = require('express')
const router = express.Router()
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

router.get('/carousels', async (req, res) => {
  try {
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

    res.json({
      influencers,
      trends,
      products: featuredProducts.map(mapProduct),
      clothes: clothesProducts.map(mapProduct),
    })
  } catch (err) {
    console.error('Error fetching carousels:', err)
    res.status(500).json({ error: 'Failed to load carousels' })
  }
})

router.get('/brands', async (req, res) => {
  try {
    const [brands, homeBrands] = await Promise.all([
      prisma.brand.findMany({
        where: { isVisible: true },
        orderBy: { name: 'asc' },
      }),
      prisma.homeBrand.findMany({
        orderBy: { sortOrder: 'asc' },
      }),
    ])
    res.json({ brands, brands2: homeBrands })
  } catch (err) {
    console.error('Error fetching brands:', err)
    res.status(500).json({ error: 'Failed to load brands' })
  }
})

router.get('/banners', async (req, res) => {
  try {
    const banners = await prisma.banner.findMany({
      orderBy: { sortOrder: 'asc' },
    })
    res.json(banners)
  } catch (err) {
    console.error('Error fetching banners:', err)
    res.status(500).json({ error: 'Failed to load banners' })
  }
})

router.get('/trends', async (req, res) => {
  try {
    const trends = await prisma.trend.findMany()
    res.json(trends)
  } catch (err) {
    console.error('Error fetching trends:', err)
    res.status(500).json({ error: 'Failed to load trends' })
  }
})

module.exports = router
