const prisma = require('../db/prisma')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

async function listPages(page = 1, limit = 50) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const [pages, total] = await Promise.all([
    prisma.page.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.page.count(),
  ])
  return { pages, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

async function createPage(data) {
  const existing = await prisma.page.findUnique({ where: { slug: data.slug } })
  if (existing) {
    throw new AppError('Page slug already exists', 409)
  }
  return prisma.page.create({
    data: {
      id: `page-${crypto.randomUUID().slice(0, 8)}`,
      title: data.title,
      slug: data.slug,
      content: data.content,
      isPublished: data.isPublished !== undefined ? data.isPublished : false,
    },
  })
}

async function updatePage(id, data) {
  const existing = await prisma.page.findUnique({ where: { id } })
  if (!existing) {
    throw new AppError('Page not found', 404)
  }
  if (data.slug && data.slug !== existing.slug) {
    const duplicate = await prisma.page.findUnique({ where: { slug: data.slug } })
    if (duplicate) {
      throw new AppError('Page slug already exists', 409)
    }
  }
  return prisma.page.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.content !== undefined && { content: data.content }),
      ...(data.isPublished !== undefined && { isPublished: data.isPublished }),
    },
  })
}

async function deletePage(id) {
  const existing = await prisma.page.findUnique({ where: { id } })
  if (!existing) {
    throw new AppError('Page not found', 404)
  }
  await prisma.page.delete({ where: { id } })
  return { message: 'Page deleted' }
}

async function getBySlug(slug) {
  if (!slug || typeof slug !== 'string' || !slug.trim()) {
    throw new AppError('Page slug is required', 400)
  }
  const page = await prisma.page.findUnique({ where: { slug: slug.trim() } })
  if (!page || !page.isPublished) {
    throw new AppError('Page not found', 404)
  }
  return page
}

module.exports = { listPages, createPage, updatePage, deletePage, getBySlug, getPublishedPage: getBySlug }
