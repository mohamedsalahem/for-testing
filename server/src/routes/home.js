const express = require('express')
const router = express.Router()
const prisma = require('../db/prisma')

router.get('/carousels', async (req, res) => {
  try {
    const [influencers, trends, featuredProducts] = await Promise.all([
      prisma.influencer ? prisma.influencer.findMany() : Promise.resolve([]),
      prisma.trend ? prisma.trend.findMany() : Promise.resolve([]),
      prisma.product.findMany({
        where: { isVisible: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { Brand: true, ProductImage: { take: 1, orderBy: { sortOrder: 'asc' } } },
      }),
    ])

    const productsDto = featuredProducts.map(p => ({
      id: p.id,
      name: p.name,
      brandName: p.Brand ? p.Brand.name : null,
      image: p.ProductImage && p.ProductImage[0] ? p.ProductImage[0].url : null,
      price: p.price,
      slug: p.slug,
    }))

    res.json({ influencers, trends, products: productsDto })
  } catch (err) {
    console.error('Error fetching carousels:', err)
    res.status(500).json({ error: 'Failed to load carousels' })
  }
})

router.get('/brands', async (req, res) => {
  try {
    const brands = await prisma.brand.findMany({
      where: { isVisible: true },
      orderBy: { name: 'asc' },
    })
    res.json({ brands, brands2: [] })
  } catch (err) {
    console.error('Error fetching brands:', err)
    res.status(500).json({ error: 'Failed to load brands' })
  }
})

router.get('/banners', async (req, res) => {
  try {
    res.json([])
  } catch (err) {
    console.error('Error fetching banners:', err)
    res.status(500).json({ error: 'Failed to load banners' })
  }
})

router.get('/trends', async (req, res) => {
  try {
    const trends = await prisma.trend
      ? prisma.trend.findMany()
      : Promise.resolve([])
    res.json(trends)
  } catch (err) {
    console.error('Error fetching trends:', err)
    res.status(500).json({ error: 'Failed to load trends' })
  }
})

module.exports = router
