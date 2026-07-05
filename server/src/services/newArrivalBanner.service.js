const prisma = require('../db/prisma')
const crypto = require('crypto')

const DEFAULTS = [
  { type: 'shoes', image: '/images/new-shoes.jpg', bgImage: '', sortOrder: 1 },
  { type: 'clothes', image: '/images/new-clothes.jpg', bgImage: '', sortOrder: 2 },
  { type: 'bags', image: '/images/new-bags.jpg', bgImage: '', sortOrder: 3 },
]

async function getBanners() {
  let banners = await prisma.newArrivalBanner.findMany({ orderBy: { sortOrder: 'asc' } })
  if (banners.length === 0) {
    banners = DEFAULTS.map(d => ({ id: `nab-${d.type}`, ...d, link: null, createdAt: new Date(), updatedAt: new Date() }))
    await prisma.newArrivalBanner.createMany({ data: banners })
    banners = await prisma.newArrivalBanner.findMany({ orderBy: { sortOrder: 'asc' } })
  }
  return banners
}

async function updateBanner(type, data) {
  return prisma.newArrivalBanner.update({ where: { type }, data })
}

async function adminGetBanners() {
  return prisma.newArrivalBanner.findMany({ orderBy: { sortOrder: 'asc' } })
}

module.exports = { getBanners, updateBanner, adminGetBanners }
