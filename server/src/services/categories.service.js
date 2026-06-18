const prisma = require('../db/prisma')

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

module.exports = { getAll, getBySlug, getWithProductCount }
