const { AppError } = require('../../../src/utils/AppError')
const { mockCreatePrisma, mockPage } = require('../../helpers/mockFactory')

jest.mock('../../../src/db/prisma', () => mockCreatePrisma())

const prisma = require('../../../src/db/prisma')

beforeEach(() => {
  jest.clearAllMocks()
})

describe('page.service — getPublishedPage', () => {
  const pageService = require('../../../src/services/page.service')

  test('returns published page', async () => {
    prisma.page.findUnique.mockResolvedValue(mockPage())

    const result = await pageService.getPublishedPage('about-us')

    expect(result.title).toBe('About Us')
    expect(result.slug).toBe('about-us')
    expect(result.content).toBe('<p>About our company</p>')
  })

  test('throws when page not published', async () => {
    prisma.page.findUnique.mockResolvedValue(mockPage({ isPublished: false }))

    await expect(pageService.getPublishedPage('draft-page')).rejects.toThrow('Page not found')
  })

  test('throws when page not found', async () => {
    prisma.page.findUnique.mockResolvedValue(null)

    await expect(pageService.getPublishedPage('nonexistent')).rejects.toThrow('Page not found')
  })

  test('throws when slug is empty', async () => {
    await expect(pageService.getPublishedPage('')).rejects.toThrow('Page slug is required')
  })
})
