const prisma = require('../../db/prisma')
const crypto = require('crypto')
const auditService = require('../../services/audit.service')
const cloudinaryService = require('../services/cloudinary.service')
const { productToAdminDTO } = require('../dto/admin.dto')

const PROD_ADMIN_SELECT = {
  id: true, name: true, slug: true, description: true, price: true, compareAtPrice: true,
  isVisible: true, gender: true, isNew: true, isEco: true, stock: true, color: true, size: true,
  brandId: true, categoryId: true, createdAt: true, updatedAt: true,
  Brand: { select: { id: true, name: true, slug: true } },
  Category: { select: { id: true, name: true, slug: true } },
  ProductImage: { orderBy: { sortOrder: 'asc' }, select: { id: true, url: true, publicId: true, alt: true, sortOrder: true } },
}

async function list(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit) || 20))
    const search = req.query.search || ''
    const status = req.query.status || ''
    const skip = (page - 1) * limit

    const where = { deletedAt: null }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
        { Brand: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }
    if (status === 'visible') where.isVisible = true
    else if (status === 'hidden') where.isVisible = false
    else if (status === 'low-stock') where.stock = { lte: 5 }

    const [products, total] = await Promise.all([
      prisma.product.findMany({ where, select: PROD_ADMIN_SELECT, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.product.count({ where }),
    ])
    res.json({ products: products.map(productToAdminDTO), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } })
  } catch (err) {
    req.log.error('Error listing admin products: ' + err.message)
    res.status(500).json({ error: 'Failed to load products' })
  }
}

async function getById(req, res) {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id }, select: PROD_ADMIN_SELECT })
    if (!product) return res.status(404).json({ error: 'Product not found' })
    res.json(productToAdminDTO(product))
  } catch (err) {
    req.log.error('Error fetching product: ' + err.message)
    res.status(500).json({ error: 'Failed to load product' })
  }
}

async function create(req, res) {
  try {
    const data = req.body
    const id = `prod-${crypto.randomUUID().slice(0, 8)}`
    const slug = data.slug || `${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`

    const images = data.images || []

    const product = await prisma.product.create({
      data: {
        id,
        name: data.name,
        slug,
        description: data.description || null,
        price: parseFloat(data.price),
        compareAtPrice: data.compareAtPrice ? parseFloat(data.compareAtPrice) : null,
        isVisible: data.isVisible !== undefined ? data.isVisible : true,
        gender: data.gender || null,
        isNew: data.isNew || false,
        isEco: data.isEco || false,
        stock: parseInt(data.stock) || 0,
        color: data.color || null,
        size: data.size || null,
        brandId: data.brandId,
        categoryId: data.categoryId,
        ProductImage: images.length > 0 ? {
          create: images.map((img, i) => ({
            id: `pi-${crypto.randomUUID().slice(0, 8)}`,
            url: img.url,
            publicId: img.publicId || '',
            alt: img.alt || data.name,
            sortOrder: i,
          })),
        } : undefined,
      },
      select: PROD_ADMIN_SELECT,
    })

    auditService.log(req.admin?.id, 'CREATE', 'Product', product.id, { name: product.name }, req.ip).catch(() => {})
    res.status(201).json(productToAdminDTO(product))
  } catch (err) {
    req.log.error('Error creating product: ' + err.message)
    res.status(500).json({ error: 'Failed to create product: ' + err.message })
  }
}

async function update(req, res) {
  try {
    const id = req.params.id
    const data = req.body
    const existing = await prisma.product.findUnique({ where: { id }, include: { ProductImage: true } })
    if (!existing) return res.status(404).json({ error: 'Product not found' })

    const patch = {}
    if (data.name !== undefined) patch.name = data.name
    if (data.slug !== undefined) patch.slug = data.slug
    if (data.description !== undefined) patch.description = data.description
    if (data.price !== undefined) patch.price = parseFloat(data.price)
    if (data.compareAtPrice !== undefined) patch.compareAtPrice = data.compareAtPrice ? parseFloat(data.compareAtPrice) : null
    if (data.isVisible !== undefined) patch.isVisible = data.isVisible
    if (data.gender !== undefined) patch.gender = data.gender
    if (data.isNew !== undefined) patch.isNew = data.isNew
    if (data.isEco !== undefined) patch.isEco = data.isEco
    if (data.stock !== undefined) patch.stock = parseInt(data.stock)
    if (data.color !== undefined) patch.color = data.color
    if (data.size !== undefined) patch.size = data.size
    if (data.brandId !== undefined) patch.brandId = data.brandId
    if (data.categoryId !== undefined) patch.categoryId = data.categoryId

    const removedImageIds = data.removedImageIds || []
    const removedPublicIds = data.removedPublicIds || []

    const product = await prisma.$transaction(async (tx) => {
      if (removedImageIds.length > 0) {
        await tx.productImage.deleteMany({ where: { id: { in: removedImageIds } } })
      }

      if (data.images && data.images.length > 0) {
        const existingImageIds = existing.ProductImage.map(i => i.id)
        const newImages = data.images.filter(img => !img.id || !existingImageIds.includes(img.id))
        if (newImages.length > 0) {
          for (let i = 0; i < newImages.length; i++) {
            await tx.productImage.create({
              data: {
                id: `pi-${crypto.randomUUID().slice(0, 8)}`,
                url: newImages[i].url,
                publicId: newImages[i].publicId || '',
                alt: newImages[i].alt || data.name || existing.name,
                sortOrder: (data.images.findIndex(img => img === newImages[i])),
                productId: id,
              },
            })
          }
        }
        for (const img of data.images) {
          if (img.id && existingImageIds.includes(img.id) && img.sortOrder !== undefined) {
            await tx.productImage.update({ where: { id: img.id }, data: { sortOrder: img.sortOrder, alt: img.alt } })
          }
        }
      }

      return tx.product.update({ where: { id }, data: patch, select: PROD_ADMIN_SELECT })
    })

    if (removedPublicIds.length > 0) {
      cloudinaryService.deleteImages(removedPublicIds).catch(() => {
        req.log.error('Failed to delete Cloudinary images for product: ' + id)
      })
    }

    auditService.log(req.admin?.id, 'UPDATE', 'Product', product.id, { name: product.name }, req.ip).catch(() => {})
    res.json(productToAdminDTO(product))
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' })
    req.log.error('Error updating product: ' + err.message)
    res.status(500).json({ error: 'Failed to update product' })
  }
}

async function duplicate(req, res) {
  try {
    const sourceId = req.params.id
    const source = await prisma.product.findUnique({ where: { id: sourceId }, include: { ProductImage: true } })
    if (!source) return res.status(404).json({ error: 'Product not found' })

    const id = `prod-${crypto.randomUUID().slice(0, 8)}`
    const slug = `${source.slug}-copy-${Date.now()}`
    const newProduct = await prisma.product.create({
      data: {
        id,
        name: `${source.name} (Copy)`,
        slug,
        description: source.description,
        price: source.price,
        compareAtPrice: source.compareAtPrice,
        isVisible: false,
        gender: source.gender,
        isNew: false,
        isEco: source.isEco,
        stock: 0,
        color: source.color,
        size: source.size,
        brandId: source.brandId,
        categoryId: source.categoryId,
        ProductImage: source.ProductImage.length > 0 ? {
          create: source.ProductImage.map(img => ({
            id: `pi-${crypto.randomUUID().slice(0, 8)}`,
            url: img.url,
            publicId: img.publicId || '',
            alt: img.alt,
            sortOrder: img.sortOrder,
          })),
        } : undefined,
      },
      select: PROD_ADMIN_SELECT,
    })

    auditService.log(req.admin?.id, 'CREATE', 'Product', newProduct.id, { name: newProduct.name, duplicatedFrom: sourceId }, req.ip).catch(() => {})
    res.status(201).json(productToAdminDTO(newProduct))
  } catch (err) {
    req.log.error('Error duplicating product: ' + err.message)
    res.status(500).json({ error: 'Failed to duplicate product' })
  }
}

async function remove(req, res) {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id }, include: { ProductImage: true } })
    if (!product) return res.status(404).json({ error: 'Product not found' })

    const publicIds = product.ProductImage
      .map(img => img.publicId || cloudinaryService.publicIdFromUrl(img.url))
      .filter(Boolean)

    if (publicIds.length > 0) {
      await cloudinaryService.deleteImages(publicIds)
    }

    await prisma.product.update({
      where: { id: req.params.id },
      data: { deletedAt: new Date(), isVisible: false },
    })
    await prisma.recentlyViewed.deleteMany({ where: { productId: req.params.id } })
    auditService.log(req.admin?.id, 'DELETE', 'Product', req.params.id, { name: product.name }, req.ip).catch(() => {})
    res.json({ message: 'Product deleted' })
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' })
    req.log.error('Error deleting product: ' + err.message)
    res.status(500).json({ error: 'Failed to delete product' })
  }
}

module.exports = { list, getById, create, update, duplicate, remove }
