const prisma = require('../db/prisma')

async function getAllUsers(page = 1, limit = 50) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(200, Math.max(1, parseInt(limit) || 50))
  const skip = (page - 1) * limit

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        gender: true,
        role: true,
        isGuest: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.user.count(),
  ])
  return { users, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

module.exports = { getAllUsers }
