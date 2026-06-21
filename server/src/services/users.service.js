const prisma = require('../db/prisma')

async function getAllUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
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
  })
}

module.exports = { getAllUsers }
