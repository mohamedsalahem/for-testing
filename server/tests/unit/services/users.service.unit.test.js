const { mockCreatePrisma, mockUser } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())

const prisma = require('../../../src/db/prisma')

beforeEach(() => {
  jest.clearAllMocks()
})

describe('users.service — getAllUsers', () => {
  const usersService = require('../../../src/services/users.service')

  test('returns all users with selected fields', async () => {
    const users = [mockUser(), mockUser({ id: 'user-2', email: 'user2@test.com' })]
    prisma.user.findMany.mockResolvedValue(users)
    prisma.user.count.mockResolvedValue(2)

    const result = await usersService.getAllUsers()

    expect(result.users).toHaveLength(2)
    expect(result.pagination.total).toBe(2)
    expect(prisma.user.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
      skip: 0,
      take: 50,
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
  })

  test('returns empty array when no users', async () => {
    prisma.user.findMany.mockResolvedValue([])
    prisma.user.count.mockResolvedValue(0)

    const result = await usersService.getAllUsers()

    expect(result.users).toEqual([])
    expect(result.pagination.total).toBe(0)
  })
})
