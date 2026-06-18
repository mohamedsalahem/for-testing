const prisma = require('../db/prisma')

function buildWhereClause(filters) {
  const where = {
    isVisible: true,
  }

  if (filters.gender) where.gender = filters.gender
  if (filters.category) {
    where.Category = {
      slug: { contains: filters.category },
    }
  }
  if (filters.brand) {
    where.Brand = {
      name: { contains: filters.brand },
    }
  }
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search } },
      { Brand: { name: { contains: filters.search } } },
    ]
  }
  if (filters.minPrice || filters.maxPrice) {
    where.price = {}
    if (filters.minPrice) where.price.gte = parseFloat(filters.minPrice)
    if (filters.maxPrice) where.price.lte = parseFloat(filters.maxPrice)
  }
  if (filters.isNew === 'true') where.isNew = true
  if (filters.isEco === 'true') where.isEco = true

  return where
}

function buildOrderBy(sort) {
  switch (sort) {
    case 'price_asc': return { price: 'asc' }
    case 'price_desc': return { price: 'desc' }
    case 'name_asc': return { name: 'asc' }
    case 'name_desc': return { name: 'desc' }
    case 'newest': return { createdAt: 'desc' }
    default: return { createdAt: 'desc' }
  }
}

async function getProducts(filters) {
  const page = Math.max(1, parseInt(filters.page) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(filters.limit) || 20))
  const skip = (page - 1) * limit

  const where = buildWhereClause(filters)
  const orderBy = buildOrderBy(filters.sort)

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        Brand: true,
        Category: true,
        ProductImage: { orderBy: { sortOrder: 'asc' }, take: 5 },
      },
    }),
    prisma.product.count({ where }),
  ])

  return { products, total, page, limit }
}

async function getProductById(id) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      Brand: true,
      Category: true,
      ProductImage: { orderBy: { sortOrder: 'asc' }, take: 10 },
    },
  })
}

async function getProductBySlug(slug) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      Brand: true,
      Category: true,
      ProductImage: { orderBy: { sortOrder: 'asc' }, take: 10 },
    },
  })
}

async function getFeaturedProducts() {
  return prisma.product.findMany({
    where: { isVisible: true },
    orderBy: { createdAt: 'desc' },
    take: 12,
    include: {
      Brand: true,
      Category: true,
      ProductImage: { orderBy: { sortOrder: 'asc' }, take: 1 },
    },
  })
}

async function getFilters() {
  const [categories, brands, genders] = await Promise.all([
    prisma.product.groupBy({
      by: ['categoryId'],
      _count: true,
      where: { isVisible: true },
    }),
    prisma.product.groupBy({
      by: ['brandId'],
      _count: true,
      where: { isVisible: true },
    }),
    prisma.product.groupBy({
      by: ['gender'],
      _count: true,
      where: { isVisible: true, gender: { not: null } },
    }),
  ])

  const categoryNames = await prisma.category.findMany({
    where: { id: { in: categories.map(c => c.categoryId) } },
  })

  const brandNames = await prisma.brand.findMany({
    where: { id: { in: brands.map(b => b.brandId) } },
  })

  return {
    categories: categories.map(c => {
      const cat = categoryNames.find(cn => cn.id === c.categoryId)
      return { value: cat ? cat.slug : c.categoryId, label: cat ? cat.name : c.categoryId, count: c._count }
    }).filter(c => c.value),
    brands: brands.map(b => {
      const brand = brandNames.find(bn => bn.id === b.brandId)
      return { value: brand ? brand.name : b.brandId, count: b._count }
    }).filter(b => b.value),
    genders: genders.map(g => ({ value: g.gender, count: g._count })),
    priceRange: { min: 0, max: 500 },
  }
}

module.exports = { getProducts, getProductById, getProductBySlug, getFeaturedProducts, getFilters }
