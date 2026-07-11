const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

const PROD_LIST_SELECT = {
  id: true, name: true, slug: true, price: true, compareAtPrice: true,
  gender: true, color: true, size: true, isNew: true, isEco: true,
  stock: true, brandId: true, categoryId: true, isVisible: true,
  Brand: { select: { id: true, name: true, slug: true } },
  Category: { select: { id: true, name: true, slug: true } },
  ProductImage: { orderBy: { sortOrder: 'asc' }, take: 5, select: { id: true, url: true, sortOrder: true } },
}

const PROD_FEATURED_SELECT = {
  id: true, name: true, slug: true, price: true, compareAtPrice: true,
  gender: true, color: true, size: true, isNew: true, isEco: true,
  stock: true, brandId: true, categoryId: true,
  Brand: { select: { id: true, name: true, slug: true } },
  Category: { select: { id: true, name: true, slug: true } },
  ProductImage: { orderBy: { sortOrder: 'asc' }, take: 1, select: { id: true, url: true, sortOrder: true } },
}

const PROD_DETAIL_SELECT = {
  id: true, name: true, slug: true, price: true, compareAtPrice: true,
  description: true, gender: true, color: true, size: true,
  isNew: true, isEco: true, stock: true, brandId: true, categoryId: true,
  Brand: { select: { id: true, name: true, slug: true } },
  Category: { select: { id: true, name: true, slug: true } },
  ProductImage: { orderBy: { sortOrder: 'asc' }, take: 10, select: { id: true, url: true, sortOrder: true } },
  ProductVariant: {
    orderBy: [{ color: 'asc' }, { size: 'asc' }],
    select: {
      id: true, color: true, size: true, price: true, compareAtPrice: true,
      stock: true, sku: true,
      images: { orderBy: { sortOrder: 'asc' }, select: { id: true, url: true, alt: true, sortOrder: true } },
    },
  },
}

function buildWhereClause(filters) {
  const where = {
    isVisible: true,
    deletedAt: null,
  }

  if (filters.gender) where.gender = filters.gender
  if (filters.style) {
    const styles = filters.style.split(',').map(s => s.trim()).filter(Boolean)
    if (styles.length > 0) {
      where.Category = {
        OR: styles.map(s => ({ slug: { contains: s } })),
      }
    }
  } else if (filters.category) {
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
    const term = filters.search.trim()
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { description: { contains: term, mode: 'insensitive' } },
      { Brand: { name: { contains: term, mode: 'insensitive' } } },
      { Category: { name: { contains: term, mode: 'insensitive' } } },
    ]
  }
  if (filters.minPrice || filters.maxPrice) {
    where.price = {}
    if (filters.minPrice) where.price.gte = parseFloat(filters.minPrice)
    if (filters.maxPrice) where.price.lte = parseFloat(filters.maxPrice)
  }
  if (filters.size) {
    where.size = { contains: filters.size }
  }
  if (filters.color) {
    where.color = { contains: filters.color }
  }
  if (filters.isNew === 'true') where.isNew = true
  if (filters.createdAfter) {
    const days = parseInt(filters.createdAfter, 10)
    if (!isNaN(days) && days > 0) {
      const date = new Date()
      date.setDate(date.getDate() - days)
      where.createdAt = { ...where.createdAt, gte: date }
    }
  }
  if (filters.isEco === 'true') where.isEco = true
  if (filters.onSale === 'true') where.compareAtPrice = { not: null }
  if (filters.collection) {
    const term = filters.collection.replace(/[^a-zA-Z0-9 ]/g, '').trim()
    if (term) {
      const orClause = where.OR || []
      orClause.push(
        { name: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      )
      where.OR = orClause
    }
  }
  if (filters.trends) {
    const term = filters.trends.replace(/[^a-zA-Z0-9 ]/g, '').trim()
    if (term) {
      const orClause = where.OR || []
      orClause.push(
        { name: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      )
      where.OR = orClause
    }
  }
  if (filters.seller) {
    where.Brand = { ...where.Brand, name: { contains: filters.seller, mode: 'insensitive' } }
  }
  if (filters.ethical) {
    where.isEco = true
  }
  if (filters.model) {
    const orClause = where.OR || []
    orClause.push({ name: { contains: filters.model, mode: 'insensitive' } })
    where.OR = orClause
  }
  if (filters.country) {
    const term = filters.country.replace(/[^a-zA-Z ]/g, '').trim()
    if (term) {
      const orClause = where.OR || []
      orClause.push({ description: { contains: term, mode: 'insensitive' } })
      where.OR = orClause
    }
  }
  if (filters.toe_shape) {
    const term = filters.toe_shape.replace(/[^a-zA-Z ]/g, '').trim()
    if (term) {
      const orClause = where.OR || []
      orClause.push(
        { name: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      )
      where.OR = orClause
    }
  }
  if (filters.heel) {
    const term = filters.heel.replace(/[^a-zA-Z0-9 ]/g, '').trim()
    if (term) {
      const orClause = where.OR || []
      orClause.push({ description: { contains: term, mode: 'insensitive' } })
      where.OR = orClause
    }
  }

  return where
}

function buildOrderBy(sort) {
  switch (sort) {
    case 'price_asc': return { price: 'asc' }
    case 'price_desc': return { price: 'desc' }
    case 'name_asc': return { name: 'asc' }
    case 'name_desc': return { name: 'desc' }
    case 'newest': return { createdAt: 'desc' }
    case 'discount_desc':
    case 'discountDesc': return [{ compareAtPrice: 'desc' }, { price: 'asc' }]
    case 'pertinence':
    default: return { createdAt: 'desc' }
  }
}

async function getProducts(filters) {
  if (filters.budget === 'inf') {
    filters.minPrice = 0
    filters.maxPrice = 70
  } else if (filters.budget === 'sup') {
    filters.minPrice = 70
  }

  const page = Math.max(1, parseInt(filters.page) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(filters.limit) || 20))
  const skip = (page - 1) * limit

  const where = buildWhereClause(filters)
  const orderBy = buildOrderBy(filters.sort)

  let productIds = null

  if (filters.search && !filters.sort) {
    const term = filters.search.trim()
    const whereNoSearch = { isVisible: true }
    if (filters.gender) whereNoSearch.gender = filters.gender
    if (filters.style) {
      const styles = filters.style.split(',').map(s => s.trim()).filter(Boolean)
      if (styles.length > 0) {
        whereNoSearch.Category = { OR: styles.map(s => ({ slug: { contains: s } })) }
      }
    } else if (filters.category) {
      whereNoSearch.Category = { slug: { contains: filters.category } }
    }
    if (filters.brand) whereNoSearch.Brand = { name: { contains: filters.brand } }
    if (filters.minPrice || filters.maxPrice) {
      whereNoSearch.price = {}
      if (filters.minPrice) whereNoSearch.price.gte = parseFloat(filters.minPrice)
      if (filters.maxPrice) whereNoSearch.price.lte = parseFloat(filters.maxPrice)
    }
    if (filters.isNew === 'true') whereNoSearch.isNew = true
    if (filters.createdAfter) {
      const days2 = parseInt(filters.createdAfter, 10)
      if (!isNaN(days2) && days2 > 0) {
        const d2 = new Date()
        d2.setDate(d2.getDate() - days2)
        whereNoSearch.createdAt = { gte: d2 }
      }
    }
    if (filters.isEco === 'true') whereNoSearch.isEco = true
    if (filters.onSale === 'true') whereNoSearch.compareAtPrice = { not: null }
    if (filters.size) whereNoSearch.size = { contains: filters.size }
    if (filters.color) whereNoSearch.color = { contains: filters.color }
    if (filters.collection) {
      const orClause = []
      const term = filters.collection.replace(/[^a-zA-Z0-9 ]/g, '').trim()
      if (term) {
        orClause.push(
          { name: { contains: term, mode: 'insensitive' } },
          { description: { contains: term, mode: 'insensitive' } },
        )
        whereNoSearch.OR = orClause
      }
    }
    if (filters.trends) {
      const orClause = []
      const term = filters.trends.replace(/[^a-zA-Z0-9 ]/g, '').trim()
      if (term) {
        orClause.push(
          { name: { contains: term, mode: 'insensitive' } },
          { description: { contains: term, mode: 'insensitive' } },
        )
        whereNoSearch.OR = orClause
      }
    }
    if (filters.seller) {
      whereNoSearch.Brand = { ...whereNoSearch.Brand, name: { contains: filters.seller, mode: 'insensitive' } }
    }
    if (filters.ethical) {
      whereNoSearch.isEco = true
    }
    if (filters.model) {
      const orClause = whereNoSearch.OR || []
      orClause.push({ name: { contains: filters.model, mode: 'insensitive' } })
      whereNoSearch.OR = orClause
    }
    if (filters.country) {
      const term = filters.country.replace(/[^a-zA-Z ]/g, '').trim()
      if (term) {
        const orClause = whereNoSearch.OR || []
        orClause.push({ description: { contains: term, mode: 'insensitive' } })
        whereNoSearch.OR = orClause
      }
    }
    if (filters.toe_shape) {
      const term = filters.toe_shape.replace(/[^a-zA-Z ]/g, '').trim()
      if (term) {
        const orClause = whereNoSearch.OR || []
        orClause.push(
          { name: { contains: term, mode: 'insensitive' } },
          { description: { contains: term, mode: 'insensitive' } },
        )
        whereNoSearch.OR = orClause
      }
    }
    if (filters.heel) {
      const term = filters.heel.replace(/[^a-zA-Z0-9 ]/g, '').trim()
      if (term) {
        const orClause = whereNoSearch.OR || []
        orClause.push({ description: { contains: term, mode: 'insensitive' } })
        whereNoSearch.OR = orClause
      }
    }

    const [nameMatches, otherMatches] = await Promise.all([
      prisma.product.findMany({
        where: { ...whereNoSearch, name: { contains: term, mode: 'insensitive' } },
        select: { id: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.findMany({
        where: {
          ...whereNoSearch,
          name: { not: { contains: term, mode: 'insensitive' } },
          OR: [
            { description: { contains: term, mode: 'insensitive' } },
            { Brand: { name: { contains: term, mode: 'insensitive' } } },
            { Category: { name: { contains: term, mode: 'insensitive' } } },
          ],
        },
        select: { id: true },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    productIds = [...nameMatches.map(p => p.id), ...otherMatches.map(p => p.id)]
    const totalFromIds = productIds.length
    productIds = productIds.slice(skip, skip + limit)

    if (productIds.length === 0) {
      return { products: [], total: totalFromIds, page, limit }
    }

    const idOrder = productIds.reduce((acc, id, idx) => { acc[id] = idx; return acc }, {})
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: PROD_LIST_SELECT,
    })
    products.sort((a, b) => idOrder[a.id] - idOrder[b.id])

    return { products, total: totalFromIds, page, limit }
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: PROD_LIST_SELECT,
    }),
    prisma.product.count({ where }),
  ])

  return { products, total, page, limit }
}

async function getProductById(id) {
  return prisma.product.findUnique({
    where: { id },
    select: PROD_DETAIL_SELECT,
  })
}

async function getProductBySlug(slug) {
  return prisma.product.findUnique({
    where: { slug },
    select: PROD_DETAIL_SELECT,
  })
}

async function getFeaturedProducts() {
  return prisma.product.findMany({
    where: { isVisible: true },
    orderBy: { createdAt: 'desc' },
    take: 12,
    select: PROD_FEATURED_SELECT,
  })
}

async function getFilters() {
  const [
    categories, brands, genders, colors, sizes, trendsDb, totalBrands, priceAgg,
  ] = await Promise.all([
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
    prisma.product.groupBy({
      by: ['color'],
      _count: true,
      where: { isVisible: true, color: { not: null } },
    }),
    prisma.product.groupBy({
      by: ['size'],
      _count: true,
      where: { isVisible: true, size: { not: null } },
    }),
    prisma.trend.findMany({
      orderBy: { title: 'asc' },
    }),
    prisma.brand.count({ where: { isVisible: true } }),
    prisma.product.aggregate({
      _min: { price: true },
      _max: { price: true },
      where: { isVisible: true },
    }),
  ])

  const [categoryNames, brandNames] = await Promise.all([
    prisma.category.findMany({
      where: { id: { in: categories.map(c => c.categoryId) } },
    }),
    prisma.brand.findMany({
      where: { id: { in: brands.map(b => b.brandId) } },
      orderBy: { name: 'asc' },
    }),
  ])

  const validColors = [
    { id: 38, value: 'Black', label: 'Black' },
    { id: 8, value: 'Red', label: 'Red' },
    { id: 1, value: 'White', label: 'White' },
    { id: 19, value: 'Blue', label: 'Blue' },
    { id: 28, value: 'Brown', label: 'Brown' },
    { id: 35, value: 'Grey', label: 'Grey' },
    { id: 46, value: 'Silver', label: 'Silver' },
    { id: 41, value: 'Gold', label: 'Gold' },
    { id: 4, value: 'Yellow', label: 'Yellow' },
    { id: 13, value: 'Pink', label: 'Pink' },
    { id: 6887, value: 'Beige', label: 'Beige' },
    { id: 25, value: 'Green', label: 'Green' },
    { id: 7, value: 'Orange', label: 'Orange' },
    { id: 594, value: 'Multicolour', label: 'Multicolour' },
    { id: 6889, value: 'Marine', label: 'Marine' },
    { id: 15, value: 'Purple', label: 'Purple' },
    { id: 7136, value: 'Burgundy', label: 'Burgundy' },
    { id: 7124, value: 'Kaki', label: 'Kaki' },
  ]

  const availableColors = validColors.filter(vc =>
    colors.some(c => c.color && c.color.toLowerCase() === vc.value.toLowerCase())
  )

  const allSizes = sizes.map(s => s.size).filter(Boolean)

  const sizeGroups = {
    shoes: allSizes.filter(s => /^\d{1,2}$/.test(s)).sort((a, b) => parseInt(a) - parseInt(b)),
    clothes: allSizes.filter(s => /^XX?S|M|L|XL|XXL|3XL$/.test(s)),
    home: allSizes.filter(s => /cm/.test(s)),
  }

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
    priceRange: { min: priceAgg._min?.price ?? 0, max: priceAgg._max?.price ?? 500 },
    totalBrands,
    colors: availableColors,
    sizes: {
      shoes: sizeGroups.shoes,
      clothes: sizeGroups.clothes,
      home: sizeGroups.home,
    },
    trends: trendsDb.map(t => ({ value: t.title.toLowerCase().replace(/\s+/g, '-'), label: t.title })),
    budget: [
      { id: 'spinf', value: 'inf', label: '< 70 €' },
      { id: 'spsup', value: 'sup', label: '> 70 €' },
    ],
    genderOptions: [
      { value: 'H', label: 'Men' },
      { value: 'F', label: 'Women' },
      { value: 'B', label: 'Boy' },
      { value: 'G', label: 'Girl' },
    ],
    typeOptions: [
      { value: '1', label: 'Shoes' },
      { value: '200', label: 'Bags' },
      { value: '300', label: 'Clothing' },
      { value: '400', label: 'Watches & Jewellery' },
      { value: '600', label: 'Accessorie' },
      { value: '603', label: 'Accessorie' },
      { value: '611', label: 'Underwear' },
      { value: '612', label: 'Home' },
    ],
    sellers: [
      { value: 'spartoo', label: 'Store' },
    ],
    countries: [
      { value: '250', label: 'Europe' },
      { value: '73', label: 'France' },
      { value: '105', label: 'Italia' },
      { value: '171', label: 'Portugal' },
      { value: '195', label: 'Spain' },
    ],
    collections: [
      { value: 'AH', label: 'Autumn/Winter' },
      { value: 'PE', label: 'Spring/Summer' },
    ],
    toeShapes: [
      { value: '245', label: 'Peep' },
      { value: '243', label: 'Pointed' },
      { value: '244', label: 'Round' },
      { value: '242', label: 'Square' },
    ],
    heels: [
      { value: '1', label: 'Flat : 0 cm' },
      { value: '2', label: 'Small : 1 to 2cm' },
      { value: '3', label: 'Medium : 3 to 5cm' },
      { value: '4', label: 'High : 6 to 8cm' },
      { value: '5', label: 'Extra High : 9cm and up' },
    ],
    ethical: [
      { value: '5', label: 'Certified products' },
      { value: '1', label: 'Vegan' },
      { value: '3', label: 'Eco-friendly products' },
      { value: '2', label: 'Upcycling' },
      { value: '4', label: 'Ethical products' },
    ],
    styleLabels: {
      'shoes-trainers': 'Trainers', 'shoes-sandals': 'Sandals', 'shoes-mules-clogs': 'Mules / Clogs',
      'shoes-flip-flops-slides': 'Flip-flops / Slides', 'shoes-loafers-boat-shoes': 'Loafers & Boat shoes',
      'shoes-ankle-boots-boots': 'Ankle boots / Boots', 'shoes-skate-shoes': 'Skate shoes',
      'shoes-flat-shoes': 'Flat shoes', 'shoes-roller-shoes': 'Roller shoes',
      'shoes-derby-shoes-brogue-shoes': 'Derby shoes & Brogue shoes', 'shoes-boots': 'Boots',
      'shoes-court-shoes': 'Court shoes', 'shoes-espadrilles': 'Espadrilles', 'shoes-slip-ons': 'Slip ons',
      'shoes-slippers': 'Slippers', 'shoes-sports-shoes': 'Sports shoes',
      'bags-messenger-shoulder-bags': 'Messenger / Shoulder bags', 'bags-rucksacks': 'Rucksacks',
      'bags-shopper-bags': 'Shopper bags', 'bags-briefcases': 'Briefcases',
      'bags-computer-bags': 'Computer bags', 'bags-pencil-cases': 'Pencil Cases',
      'bags-pouches-clutches': 'Pouches / Clutches', 'bags-sports-bags': 'Sports bags',
      'bags-suitcase': 'Suitcase', 'bags-travel-bags': 'Travel bags',
      'bags-vanity-bags-toiletry-bags': 'Vanity bags / Toiletry bags', 'bags-wallets-purses': 'Wallets / Purses',
      'clothes-jackets': 'Jackets', 'clothes-t-shirts-polo-shirts': 'T-shirts & Polo shirts',
      'clothes-joggers-tracksuits': 'Joggers & Tracksuits', 'clothes-jumpers-cardigans': 'Jumpers & Cardigans',
      'clothes-swimwear': 'Swimwear', 'clothes-bodysuits': 'Bodysuits',
      'clothes-boxer-shorts': 'Boxer shorts', 'clothes-boxers': 'Boxers', 'clothes-coats': 'Coats',
      'clothes-dress-shirts': 'Dress shirts', 'clothes-fleece': 'Fleece', 'clothes-jeans': 'Jeans',
      'clothes-jumpsuits-dungarees': 'Jumpsuits / Dungarees', 'clothes-leggings': 'Leggings',
      'clothes-pyjamas-nightgowns': 'Pyjamas / Nightgowns', 'clothes-shorts': 'Shorts',
      'clothes-socks-tights': 'Socks and tights', 'clothes-suits-ties': 'Suits and Ties',
      'clothes-trousers': 'Trousers', 'clothes-underpants-brief': 'Underpants / Brief',
      'accessories-shoe-accessories': 'Shoe accessories', 'accessories-care': 'Care',
    },
  }
}

async function createProduct(data) {
  if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
    throw new AppError('Product name is required', 400)
  }
  if (!data.brandId || typeof data.brandId !== 'string') {
    throw new AppError('brandId is required', 400)
  }
  if (!data.categoryId || typeof data.categoryId !== 'string') {
    throw new AppError('categoryId is required', 400)
  }
  const price = parseFloat(data.price)
  if (!Number.isFinite(price) || price <= 0) {
    throw new AppError('Price must be a positive number', 400)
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
    select: PROD_LIST_SELECT,
  })
}

async function updateProduct(id, data) {
  const patch = {}
  if (data.name !== undefined) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      throw new AppError('Product name cannot be empty', 400)
    }
    patch.name = data.name.trim()
  }
  if (data.slug !== undefined) patch.slug = data.slug
  if (data.description !== undefined) patch.description = data.description
  if (data.price !== undefined) {
    const price = parseFloat(data.price)
    if (!Number.isFinite(price) || price <= 0) {
      throw new AppError('Price must be a positive number', 400)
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
    select: PROD_LIST_SELECT,
  })
}

async function deleteProduct(id) {
  const product = await prisma.product.findUnique({ where: { id } })
  if (!product) {
    throw new AppError('Product not found', 404)
  }
  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date(), isVisible: false },
  })
  await prisma.recentlyViewed.deleteMany({ where: { productId: id } })
  return { message: 'Product soft-deleted' }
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
    select: PROD_FEATURED_SELECT,
  })
}

const RECENTLY_VIEWED_MAX = 10

async function recordProductView(userId, productId) {
  if (!userId || !productId) return

  const existing = await prisma.recentlyViewed.findUnique({
    where: { userId_productId: { userId, productId } },
  })

  if (existing) {
    await prisma.recentlyViewed.update({
      where: { id: existing.id },
      data: { viewedAt: new Date() },
    })
    return
  }

  await prisma.recentlyViewed.create({
    data: {
      id: `rv-${userId}-${productId}`,
      userId,
      productId,
    },
  })

  const count = await prisma.recentlyViewed.count({ where: { userId } })
  if (count > RECENTLY_VIEWED_MAX) {
    const oldest = await prisma.recentlyViewed.findMany({
      where: { userId },
      orderBy: { viewedAt: 'asc' },
      take: count - RECENTLY_VIEWED_MAX,
      select: { id: true },
    })
    if (oldest.length > 0) {
      await prisma.recentlyViewed.deleteMany({
        where: { id: { in: oldest.map(o => o.id) } },
      })
    }
  }
}

async function getRecentlyViewed(userId, limit = RECENTLY_VIEWED_MAX) {
  if (!userId) return []

  const items = await prisma.recentlyViewed.findMany({
    where: { userId },
    orderBy: { viewedAt: 'desc' },
    take: limit,
    include: {
      Product: {
        where: { isVisible: true, deletedAt: null },
        select: {
          id: true, name: true, slug: true, price: true, compareAtPrice: true,
          isNew: true, isEco: true,
          Brand: { select: { name: true } },
          Category: { select: { id: true, slug: true } },
          ProductImage: { take: 1, orderBy: { sortOrder: 'asc' }, select: { url: true } },
        },
      },
    },
  })

  return items
    .filter(item => item.Product)
    .map(item => ({
      id: item.productId,
      name: item.Product.name,
      slug: item.Product.slug,
      price: item.Product.price,
      originalPrice: item.Product.compareAtPrice || null,
      brandName: item.Product.Brand?.name || null,
      image: item.Product.ProductImage?.[0]?.url || null,
      isNew: item.Product.isNew || false,
      isEco: item.Product.isEco || false,
      categoryId: item.Product.Category?.id || null,
      categorySlug: item.Product.Category?.slug || null,
      viewedAt: item.viewedAt,
    }))
}

module.exports = { getProducts, getProductById, getProductBySlug, getFeaturedProducts, getFilters, createProduct, updateProduct, deleteProduct, getRelatedProducts, recordProductView, getRecentlyViewed }
