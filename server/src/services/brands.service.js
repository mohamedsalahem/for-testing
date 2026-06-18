const prisma = require('../db/prisma')

async function getAllBrands() {
  return prisma.brand.findMany({
    where: { isVisible: true },
    orderBy: { name: 'asc' },
  })
}

async function getFeaturedBrands() {
  return prisma.brand.findMany({
    where: { isVisible: true },
    orderBy: { name: 'asc' },
    take: 8,
  })
}

async function getBrandBySlug(slug) {
  return prisma.brand.findUnique({
    where: { slug },
  })
}

async function getBrandsBySegment(segment) {
  let where = { isVisible: true }
  if (segment === 'women') {
    where = {
      ...where,
      Product: { some: { gender: 'women', isVisible: true } },
    }
  } else if (segment === 'men') {
    where = {
      ...where,
      Product: { some: { gender: 'men', isVisible: true } },
    }
  }
  return prisma.brand.findMany({
    where,
    orderBy: { name: 'asc' },
  })
}

module.exports = { getAllBrands, getFeaturedBrands, getBrandBySlug, getBrandsBySegment }
