const prisma = require('../db/prisma')

async function getAll() {
  return prisma.trend.findMany({
    orderBy: { createdAt: 'desc' },
  })
}

async function getById(id) {
  const trend = await prisma.trend.findUnique({ where: { id } })
  if (!trend) {
    throw Object.assign(new Error('Trend not found'), { status: 404 })
  }
  return trend
}

module.exports = { getAll, getById }
