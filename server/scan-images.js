const { PrismaClient } = require('@prisma/client')
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')
require('dotenv').config()
const adapter = new PrismaMariaDb(process.env.DATABASE_URL, {})
const p = new PrismaClient({ adapter })

;(async () => {
  const brands = await p.brand.findMany()
  const cats = await p.category.findMany()
  const imgs = await p.productImage.findMany()
  const banners = await p.banner.findMany()
  const infs = await p.influencer.findMany()
  const trends = await p.trend.findMany()
  const hbs = await p.homeBrand.findMany()

  const all = []

  brands.forEach(b => {
    if (b.logoUrl) all.push({ table: 'Brand', id: b.id, field: 'logoUrl', url: b.logoUrl })
    if (b.image) all.push({ table: 'Brand', id: b.id, field: 'image', url: b.image })
  })
  cats.forEach(c => {
    if (c.imageUrl) all.push({ table: 'Category', id: c.id, field: 'imageUrl', url: c.imageUrl })
  })
  imgs.forEach(i => {
    if (i.url) all.push({ table: 'ProductImage', id: i.id, field: 'url', url: i.url })
  })
  banners.forEach(b => {
    if (b.image) all.push({ table: 'Banner', id: b.id, field: 'image', url: b.image })
    if (b.imageMobile) all.push({ table: 'Banner', id: b.id, field: 'imageMobile', url: b.imageMobile })
  })
  infs.forEach(i => {
    if (i.image) all.push({ table: 'Influencer', id: i.id, field: 'image', url: i.image })
  })
  trends.forEach(t => {
    if (t.image) all.push({ table: 'Trend', id: t.id, field: 'image', url: t.image })
  })
  hbs.forEach(h => {
    if (h.image) all.push({ table: 'HomeBrand', id: h.id, field: 'image', url: h.image })
  })

  const ext = all.filter(x => x.url.startsWith('http'))
  const local = all.filter(x => x.url.startsWith('/'))

  console.log(`Total image URL fields: ${all.length}`)
  console.log(`External (http/https): ${ext.length}`)
  console.log(`Local paths (/images etc): ${local.length}`)
  console.log()
  
  if (ext.length) {
    console.log('=== EXTERNAL URLs TO MIGRATE ===')
    ext.forEach(x => console.log(`  ${x.table}.${x.id}.${x.field} = ${x.url}`))
  }
  
  if (local.length) {
    console.log('=== LOCAL PATHS (need read-from-disk + upload) ===')
    local.slice(0, 5).forEach(x => console.log(`  ${x.table}.${x.id}.${x.field} = ${x.url}`))
    if (local.length > 5) console.log(`  ... and ${local.length - 5} more`)
  }

  await p.$disconnect()
})()
