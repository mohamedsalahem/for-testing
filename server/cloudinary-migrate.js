const { PrismaClient } = require('@prisma/client')
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')
const cloudinary = require('cloudinary').v2
const fs = require('fs')
const path = require('path')

require('dotenv').config()

// ── Cloudinary config from environment ──
const {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} = process.env

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.error('Cloudinary credentials are required: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET')
  process.exit(1)
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
})

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL required')
const url = new URL(connectionString)
const sslMode = (url.searchParams.get('ssl-mode') || url.searchParams.get('sslmode') || '').toLowerCase()
let sslConfig
if (sslMode === 'disabled') {
  sslConfig = false
} else {
  const caCertPath = process.env.DATABASE_CA_CERT
  if (caCertPath && fs.existsSync(caCertPath)) {
    sslConfig = {
      ca: [fs.readFileSync(caCertPath)],
    }
  } else {
    sslConfig = false
  }
}
const config = {
  host: url.hostname,
  port: Number(url.port) || 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ''),
  ssl: sslConfig,
  connectTimeout: 5000,
}
const adapter = new PrismaMariaDb(config, {})
const p = new PrismaClient({ adapter })

// Root of public images on disk
const PUBLIC_IMAGES_ROOT = path.resolve(__dirname, '..', 'client', 'public')

// Track results
const results = { scanned: 0, migrated: 0, skipped: 0, failed: [], mapping: [] }

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

async function getImageBuffer(localPath) {
  // localPath looks like "/images/brands/adidas.png"
  const absPath = path.join(PUBLIC_IMAGES_ROOT, localPath.replace(/^\//, ''))
  if (!fs.existsSync(absPath)) {
    console.warn(`  ⚠ File not found: ${absPath}`)
    return null
  }
  return fs.readFileSync(absPath)
}

async function uploadToCloudinary(buffer, publicId) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        overwrite: true,
        resource_type: 'image',
        folder: 'spartoo-migration'
      },
      (err, result) => {
        if (err) return reject(err)
        resolve(result)
      }
    )
    uploadStream.end(buffer)
  })
}

async function uploadWithRetry(buffer, publicId, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await uploadToCloudinary(buffer, publicId)
      return result
    } catch (err) {
      console.error(`  ⚠ Upload attempt ${attempt}/${retries} failed for ${publicId}: ${err.message}`)
      if (attempt < retries) await sleep(2000 * attempt)
    }
  }
  throw new Error(`Failed after ${retries} retries`)
}

// ── Collect all image URL fields ──
async function collectAllImageFields() {
  const fields = []

  const brands = await p.brand.findMany()
  for (const b of brands) {
    if (b.logoUrl) fields.push({ table: 'brand', id: b.id, field: 'logoUrl', url: b.logoUrl, pk: 'id' })
    if (b.image) fields.push({ table: 'brand', id: b.id, field: 'image', url: b.image, pk: 'id' })
  }

  const cats = await p.category.findMany()
  for (const c of cats) {
    if (c.imageUrl) fields.push({ table: 'category', id: c.id, field: 'imageUrl', url: c.imageUrl, pk: 'id' })
  }

  const imgs = await p.productImage.findMany()
  for (const i of imgs) {
    if (i.url) fields.push({ table: 'productImage', id: i.id, field: 'url', url: i.url, pk: 'id' })
  }

  const banners = await p.banner.findMany()
  for (const b of banners) {
    if (b.image) fields.push({ table: 'banner', id: b.id, field: 'image', url: b.image, pk: 'id' })
    if (b.imageMobile) fields.push({ table: 'banner', id: b.id, field: 'imageMobile', url: b.imageMobile, pk: 'id' })
  }

  const infs = await p.influencer.findMany()
  for (const i of infs) {
    if (i.image) fields.push({ table: 'influencer', id: i.id, field: 'image', url: i.image, pk: 'id' })
  }

  const trends = await p.trend.findMany()
  for (const t of trends) {
    if (t.image) fields.push({ table: 'trend', id: t.id, field: 'image', url: t.image, pk: 'id' })
  }

  const hbs = await p.homeBrand.findMany()
  for (const h of hbs) {
    if (h.image) fields.push({ table: 'homeBrand', id: h.id, field: 'image', url: h.image, pk: 'id' })
  }

  return fields
}

// ── Build a safe public_id from the URL path ──
function makePublicId(url) {
  // "/images/brands/nike.png" → "brands-nike-png"
  return url
    .replace(/^\//, '')
    .replace(/\//g, '-')
    .replace(/\./g, '-')
}

// ── Update a single field in DB ──
async function updateField(table, pkValue, pkName, field, newUrl) {
  // Map table name to Prisma model
  const modelMap = {
    brand: 'brand',
    category: 'category',
    productImage: 'productImage',
    banner: 'banner',
    influencer: 'influencer',
    trend: 'trend',
    homeBrand: 'homeBrand'
  }
  const model = modelMap[table]
  if (!model) throw new Error(`Unknown table: ${table}`)

  await p[model].update({
    where: { [pkName]: pkValue },
    data: { [field]: newUrl }
  })
}

// ── Main ──
;(async () => {
  console.log('=== CLOUDINARY BULK IMAGE MIGRATION ===')
  console.log(`Started: ${new Date().toISOString()}\n`)

  // 1. Collect all image fields
  const allFields = await collectAllImageFields()
  results.scanned = allFields.length
  console.log(`Scanned ${allFields.length} image URL fields\n`)

  // Filter: only local file paths (/images/...)
  const toMigrate = allFields.filter(f => f.url.startsWith('/'))
  const alreadyCloudinary = allFields.filter(f => f.url.includes('cloudinary'))
  const external = allFields.filter(f => f.url.startsWith('http') && !f.url.includes('cloudinary'))

  if (external.length) {
    console.warn(`⚠ Found ${external.length} external URLs - will download + upload:`)
    external.forEach(f => console.warn(`  ${f.table}.${f.id}.${f.field} = ${f.url}`))
  }

  if (alreadyCloudinary.length) {
    console.log(`Skipping ${alreadyCloudinary.length} already-Cloudinary URLs\n`)
  }

  results.skipped = alreadyCloudinary.length

  const allToProcess = [...toMigrate, ...external]
  console.log(`To process: ${allToProcess.length} (${toMigrate.length} local + ${external.length} external)\n`)

  // 2. For each, upload to Cloudinary and update DB
  for (let i = 0; i < allToProcess.length; i++) {
    const entry = allToProcess[i]
    console.log(`[${i + 1}/${allToProcess.length}] ${entry.table}.${entry.id}.${entry.field}`)
    console.log(`  Old URL: ${entry.url}`)

    try {
      let buffer
      if (entry.url.startsWith('http')) {
        // External URL - download it
        console.log(`  Downloading from ${entry.url}...`)
        const resp = await fetch(entry.url)
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        buffer = Buffer.from(await resp.arrayBuffer())
      } else {
        // Local file - read from disk
        buffer = await getImageBuffer(entry.url)
        if (!buffer) {
          console.log(`  ⏭ Skipping (file not found)`)
          results.failed.push(entry)
          continue
        }
      }

      const publicId = makePublicId(entry.url)
      console.log(`  Uploading to cloudinary...`)
      const result = await uploadWithRetry(buffer, publicId)
      const newUrl = result.secure_url
      console.log(`  New URL: ${newUrl}`)

      // Update DB
      console.log(`  Updating DB...`)
      await updateField(entry.table, entry.id, entry.pk, entry.field, newUrl)

      results.migrated++
      results.mapping.push({ table: entry.table, id: entry.id, field: entry.field, oldUrl: entry.url, newUrl })
      console.log(`  ✅ Migrated\n`)
    } catch (err) {
      console.error(`  ❌ FAILED: ${err.message}\n`)
      results.failed.push(entry)
    }
  }

  // 3. Final verification
  console.log('\n=== FINAL VERIFICATION ===')
  const verifyFields = await collectAllImageFields()
  let remainingExternal = 0
  for (const f of verifyFields) {
    if (f.url.startsWith('http') && !f.url.includes('cloudinary')) {
      console.error(`  ❌ Remaining external URL: ${f.table}.${f.id}.${f.field} = ${f.url}`)
      remainingExternal++
    }
  }

  console.log('\n=== MIGRATION REPORT ===')
  console.log(`Total scanned:    ${results.scanned}`)
  console.log(`Total migrated:   ${results.migrated}`)
  console.log(`Total skipped:    ${results.skipped}`)
  console.log(`Failures:         ${results.failed.length}`)
  console.log(`Remaining extern: ${remainingExternal}`)

  if (results.failed.length) {
    console.log('\n=== FAILED UPLOADS ===')
    results.failed.forEach(f => console.log(`  ${f.table}.${f.id}.${f.field} = ${f.url}`))
  }

  console.log(`\nFinished: ${new Date().toISOString()}`)

  // Write mapping table to disk
  const mappingPath = path.resolve(__dirname, 'cloudinary-mapping.json')
  fs.writeFileSync(mappingPath, JSON.stringify(results.mapping, null, 2))
  console.log(`\nMapping table saved to: ${mappingPath}`)

  await p.$disconnect()
})().catch(async (err) => {
  console.error('\nFATAL:', err)
  await p.$disconnect()
  process.exit(1)
})
