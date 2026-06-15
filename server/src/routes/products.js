const express = require('express');
const prisma = require('../db/prisma');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { gender, category, brand, search } = req.query;

    const where = {};

    if (gender) where.gender = gender;
    if (category) where.category = category;
    if (brand) where.brandName = { contains: brand, mode: 'insensitive' };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { brandName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({ where });
    res.json(products);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Failed to load products' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: parseInt(req.params.id) },
    });

    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: 'Failed to load product' });
  }
});

module.exports = router;
