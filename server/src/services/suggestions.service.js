const prisma = require('../db/prisma')

const SUGGESTION_LIMIT = 5

async function getSuggestions(query) {
  if (!query || query.trim().length < 2) {
    return { products: [], brands: [], categories: [] }
  }

  const term = query.trim()

  const [products, brands, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        isVisible: true,
        deletedAt: null,
        name: { contains: term, mode: 'insensitive' },
      },
      select: {
        id: true, name: true, slug: true, price: true,
        ProductImage: { orderBy: { sortOrder: 'asc' }, take: 1, select: { url: true } },
      },
      take: SUGGESTION_LIMIT,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.brand.findMany({
      where: {
        isVisible: true,
        name: { contains: term, mode: 'insensitive' },
      },
      select: { id: true, name: true, slug: true, image: true },
      take: SUGGESTION_LIMIT,
      orderBy: { name: 'asc' },
    }),
    prisma.category.findMany({
      where: {
        isVisible: true,
        name: { contains: term, mode: 'insensitive' },
      },
      select: { id: true, name: true, slug: true, imageUrl: true },
      take: SUGGESTION_LIMIT,
      orderBy: { name: 'asc' },
    }),
  ])

  return {
    products: products.map(p => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      image: p.ProductImage?.[0]?.url || null,
    })),
    brands: brands.map(b => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      image: b.image || null,
    })),
    categories: categories.map(c => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      imageUrl: c.imageUrl || null,
    })),
  }
}

module.exports = { getSuggestions }
