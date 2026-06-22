const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

async function getAll() {
  return prisma.category.findMany({
    where: { isVisible: true },
    orderBy: { name: 'asc' },
  })
}

async function getBySlug(slug) {
  return prisma.category.findUnique({
    where: { slug },
  })
}

async function getWithProductCount() {
  const categories = await prisma.category.findMany({
    where: { isVisible: true },
    orderBy: { name: 'asc' },
  })

  const counts = await prisma.product.groupBy({
    by: ['categoryId'],
    _count: true,
    where: { isVisible: true },
  })

  return categories.map(cat => {
    const count = counts.find(c => c.categoryId === cat.id)
    return {
      ...cat,
      productCount: count ? count._count : 0,
    }
  })
}

async function createCategory(data) {
  if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
    throw new AppError('Category name is required', 400)
  }
  if (!data.slug || typeof data.slug !== 'string' || !data.slug.trim()) {
    throw new AppError('Category slug is required', 400)
  }
  return prisma.category.create({
    data: {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      name: data.name.trim(),
      slug: data.slug.trim(),
      imageUrl: data.imageUrl || null,
      isVisible: data.isVisible !== undefined ? data.isVisible : true,
      parentId: data.parentId || null,
      iconClass: data.iconClass || null,
    },
  })
}

module.exports = { getAll, getBySlug, getWithProductCount, createCategory }
