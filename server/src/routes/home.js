const express = require('express');
const prisma = require('../db/prisma');
const router = express.Router();

router.get('/carousels', async (req, res) => {
  try {
    const [influencers, trends, products, clothes] = await Promise.all([
      prisma.influencer.findMany(),
      prisma.trend.findMany(),
      prisma.product.findMany({ where: { category: 'shoes' } }),
      prisma.product.findMany({ where: { category: 'clothes' } }),
    ]);

    res.json({ influencers, trends, carouselProducts: products, carouselClothes: clothes });
  } catch (err) {
    console.error('Error fetching carousels:', err);
    res.status(500).json({ error: 'Failed to load carousels' });
  }
});

router.get('/banners', async (req, res) => {
  try {
    const banners = await prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json(banners);
  } catch (err) {
    console.error('Error fetching banners:', err);
    res.status(500).json({ error: 'Failed to load banners' });
  }
});

router.get('/brands', async (req, res) => {
  try {
    const brands = await prisma.homeBrand.findMany({ where: { groupName: 'brands' }, orderBy: { sortOrder: 'asc' } });
    const brands2 = await prisma.homeBrand.findMany({ where: { groupName: 'brands2' }, orderBy: { sortOrder: 'asc' } });
    res.json({ brands, brands2 });
  } catch (err) {
    console.error('Error fetching brands:', err);
    res.status(500).json({ error: 'Failed to load brands' });
  }
});

router.get('/trends', async (req, res) => {
  try {
    const trends = await prisma.trend.findMany();
    res.json(trends);
  } catch (err) {
    console.error('Error fetching trends:', err);
    res.status(500).json({ error: 'Failed to load trends' });
  }
});

module.exports = router;
