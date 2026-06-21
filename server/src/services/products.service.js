const prisma = require('../db/prisma')
const crypto = require('crypto')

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
      { name: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
      { Brand: { name: { contains: filters.search, mode: 'insensitive' } } },
      { Category: { name: { contains: filters.search, mode: 'insensitive' } } },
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

async function createProduct(data) {
  if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
    throw Object.assign(new Error('Product name is required'), { status: 400 })
  }
  if (!data.brandId || typeof data.brandId !== 'string') {
    throw Object.assign(new Error('brandId is required'), { status: 400 })
  }
  if (!data.categoryId || typeof data.categoryId !== 'string') {
    throw Object.assign(new Error('categoryId is required'), { status: 400 })
  }
  const price = parseFloat(data.price)
  if (!Number.isFinite(price) || price <= 0) {
    throw Object.assign(new Error('Price must be a positive number'), { status: 400 })
  }

  const id = `prod-${crypto.randomUUID().slice(0, 8)}`
  return prisma.product.create({
    data: {
      id,
      name: data.name.trim(),
      slug: data.slug || id,
      description: data.description || null,
      price,
      compareAtPrice: data.compareAtPrice ? parseFloat(data.compareAtPrice) : null,
      isVisible: data.isVisible !== undefined ? data.isVisible : true,
      gender: data.gender || null,
      isNew: data.isNew || false,
      isEco: data.isEco || false,
      color: data.color || null,
      size: data.size || null,
      brandId: data.brandId,
      categoryId: data.categoryId,
    },
    include: { Brand: true, Category: true, ProductImage: true },
  })
}

async function updateProduct(id, data) {
  const patch = {}
  if (data.name !== undefined) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      throw Object.assign(new Error('Product name cannot be empty'), { status: 400 })
    }
    patch.name = data.name.trim()
  }
  if (data.slug !== undefined) patch.slug = data.slug
  if (data.description !== undefined) patch.description = data.description
  if (data.price !== undefined) {
    const price = parseFloat(data.price)
    if (!Number.isFinite(price) || price <= 0) {
      throw Object.assign(new Error('Price must be a positive number'), { status: 400 })
    }
    patch.price = price
  }
  if (data.compareAtPrice !== undefined) patch.compareAtPrice = data.compareAtPrice ? parseFloat(data.compareAtPrice) : null
  if (data.isVisible !== undefined) patch.isVisible = data.isVisible
  if (data.gender !== undefined) patch.gender = data.gender
  if (data.isNew !== undefined) patch.isNew = data.isNew
  if (data.isEco !== undefined) patch.isEco = data.isEco
  if (data.color !== undefined) patch.color = data.color
  if (data.size !== undefined) patch.size = data.size
  if (data.brandId !== undefined) patch.brandId = data.brandId
  if (data.categoryId !== undefined) patch.categoryId = data.categoryId
  return prisma.product.update({
    where: { id },
    data: patch,
    include: { Brand: true, Category: true, ProductImage: true },
  })
}

async function deleteProduct(id) {
  await prisma.productImage.deleteMany({ where: { productId: id } })
  await prisma.cartItem.deleteMany({ where: { productId: id } })
  await prisma.wishlistItem.deleteMany({ where: { productId: id } })
  await prisma.product.delete({ where: { id } })
  return { message: 'Product deleted' }
}

async function getRelatedProducts(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    select: { categoryId: true, brandId: true },
  })

  if (!product) return []

  return prisma.product.findMany({
    where: {
      id: { not: id },
      isVisible: true,
      OR: [
        { categoryId: product.categoryId },
        { brandId: product.brandId },
      ],
    },
    take: 8,
    include: {
      Brand: true,
      Category: true,
      ProductImage: { orderBy: { sortOrder: 'asc' }, take: 1 },
    },
  })
}

module.exports = { getProducts, getProductById, getProductBySlug, getFeaturedProducts, getFilters, createProduct, updateProduct, deleteProduct, getRelatedProducts }
