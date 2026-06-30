const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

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
  } else if (segment && /^\d+$/.test(segment)) {
    where = {
      ...where,
      Product: { some: { categoryId: segment, isVisible: true } },
    }
  }
  return prisma.brand.findMany({
    where,
    orderBy: { name: 'asc' },
  })
}

async function createBrand(data) {
  if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
    throw new AppError('Brand name is required', 400)
  }
  if (!data.slug || typeof data.slug !== 'string' || !data.slug.trim()) {
    throw new AppError('Brand slug is required', 400)
  }
  return prisma.brand.create({
    data: {
      id: `brand-${crypto.randomUUID().slice(0, 8)}`,
      name: data.name.trim(),
      slug: data.slug.trim(),
      logoUrl: data.logoUrl || null,
      isVisible: data.isVisible !== undefined ? data.isVisible : true,
      isFeatured: data.isFeatured || false,
      heroImage: data.heroImage || null,
      description: data.description || null,
      image: data.image || null,
      link: data.link || null,
    },
  })
}

module.exports = { getAllBrands, getFeaturedBrands, getBrandBySlug, getBrandsBySegment, createBrand }
