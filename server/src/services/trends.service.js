const prisma = require('../db/prisma')
const { AppError } = require('../utils/AppError')

async function getAll() {
  return prisma.trend.findMany({
    orderBy: { createdAt: 'desc' },
  })
}

async function getById(id) {
  const trend = await prisma.trend.findUnique({ where: { id } })
  if (!trend) {
    throw new AppError('Trend not found', 404)
  }
  return trend
}

module.exports = { getAll, getById }
