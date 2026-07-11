/**
 * Maps Spartoo reference images from `references/refernce/` to
 * `client/public/images/products/` placeholder filenames.
 *
 * Strategy: bulk-categorize reference images by their source page,
 * then assign them to product slots by gender (women/men/children/unisex).
 *
 * Run: cd scripts && node map-reference-images.js
 */

const fs = require('fs')
const path = require('path')

const REF_DIR = path.join(__dirname, '..', 'references', 'refernce')
const PRODUCT_IMG_DIR = path.join(__dirname, '..', 'client', 'public', 'images', 'products')

const PRODUCT_RE = /^\d+_\d+_[A-Z]\.jpg$/

// ── 1. Collect all product images from reference _files directories ──
const dirs = fs.readdirSync(REF_DIR, { withFileTypes: true })
  .filter(d => d.isDirectory() && d.name.endsWith('_files'))

// Assign each directory to a pool
function categorizeDir(dirname) {
  const n = dirname.toLowerCase()
  if (n.includes('women')) return 'women'
  if (n.includes('men')) {
    if (n.includes('pellet') || n.includes('macho')) return 'pellet'
    if (n.includes('secure') || n.includes('payment')) return 'other'
    return 'men'
  }
  if (n.includes('children') || n.includes('enfant')) return 'children'
  if (n.includes('sport')) return 'sport'
  if (n.includes('new arrivals')) return 'newArrivals'
  if (n.includes('outlet')) return 'outlet'
  if (n.includes('exclusives')) return 'exclusives'
  if (n.includes('shopping bag') || n.includes('shpping') || n.includes('my shopping bag')) return 'shoppingBag'
  if (n.includes('shoes, bags and clothes')) return 'homepage'
  if (n.includes('product page')) return 'productPage'
  if (n.includes('favourite')) return 'wishlist'
  return 'other'
}

const pools = {
  women:       [],
  men:         [],
  children:    [],
  sport:       [],
  newArrivals: [],
  outlet:      [],
  exclusives:  [],
  shoppingBag: [],
  homepage:    [],
  productPage: [],
  pellet:      [],
  wishlist:    [],
  other:       [],
}

const allImages = [] // { name, fullPath, pool }

for (const dir of dirs) {
  const pool = categorizeDir(dir.name)
  const files = fs.readdirSync(path.join(REF_DIR, dir.name))
  const productFiles = files.filter(f => PRODUCT_RE.test(f))

  for (const f of productFiles) {
    const fullPath = path.join(REF_DIR, dir.name, f)
    allImages.push({ name: f, fullPath, pool })
    pools[pool].push(f)
  }
}

console.log('Unique product images per pool (including duplicates):')
for (const [k, v] of Object.entries(pools)) {
  console.log(`  ${k}: ${v.length}`)
}
console.log(`Total image references: ${allImages.length}`)

// ── 2. Deduplicate images across pools (keep first occurrence) ──
const seen = new Set()
const deduped = {}
for (const [poolName, files] of Object.entries(pools)) {
  deduped[poolName] = []
  for (const f of files) {
    if (!seen.has(f)) {
      seen.add(f)
      deduped[poolName].push(f)
    }
  }
}

console.log('\nAfter dedup per pool:')
let totalUnique = 0
for (const [k, v] of Object.entries(deduped)) {
  console.log(`  ${k}: ${v.length}`)
  totalUnique += v.length
}
console.log(`Total unique (should match): ${totalUnique}`)
console.log(`Seen count: ${seen.size}`)

// ── 3. Build assignment mapping ──
const priorityOrder = {
  women:     ['women', 'newArrivals', 'exclusives', 'outlet', 'homepage', 'productPage', 'shoppingBag', 'wishlist', 'pellet', 'other', 'men', 'sport', 'children'],
  men:       ['men', 'pellet', 'newArrivals', 'exclusives', 'outlet', 'homepage', 'productPage', 'shoppingBag', 'wishlist', 'other', 'women', 'sport', 'children'],
  children:  ['children', 'newArrivals', 'homepage', 'shoppingBag', 'outlet', 'exclusives', 'other', 'women', 'men', 'sport', 'pellet', 'productPage', 'wishlist'],
  unisex:    ['sport', 'newArrivals', 'shoppingBag', 'homepage', 'outlet', 'exclusives', 'other', 'women', 'men', 'children', 'pellet', 'productPage', 'wishlist'],
}

// Image quality tiers: prefer 350px+ over small thumbnails
function imageSize(name) {
  const m = name.match(/_(\d+)_/)
  return m ? parseInt(m[1], 10) : 0
}

function pickFromPools(poolsPriority, usedSet) {
  // First pass: prefer images >= 350px
  for (const poolName of poolsPriority) {
    const available = deduped[poolName].filter(f => !usedSet.has(f) && imageSize(f) >= 350)
    if (available.length > 0) {
      usedSet.add(available[0])
      return available[0]
    }
  }
  // Second pass: any size
  for (const poolName of poolsPriority) {
    const available = deduped[poolName].filter(f => !usedSet.has(f))
    if (available.length > 0) {
      usedSet.add(available[0])
      return available[0]
    }
  }
  return null
}

const usedSet = new Set()
const assignments = {} // targetFilename -> sourceFilename

// Women products (w-1 to w-86)
const womenAlts = new Set([1, 2, 19, 22, 28])
for (let i = 1; i <= 86; i++) {
  const key = `w-${i}`
  const main = pickFromPools(priorityOrder.women, usedSet)
  if (main) assignments[`product-${key}.jpg`] = main
  else console.error(`No image for product-${key}.jpg`)
  if (womenAlts.has(i)) {
    const alt = pickFromPools(priorityOrder.women, usedSet)
    if (alt) assignments[`product-${key}alt.jpg`] = alt
    else console.error(`No image for product-${key}alt.jpg`)
  }
}

// Men products (m-1 to m-35)
const menAlts = new Set([17, 20, 26])
for (let i = 1; i <= 35; i++) {
  const key = `m-${i}`
  const main = pickFromPools(priorityOrder.men, usedSet)
  if (main) assignments[`product-${key}.jpg`] = main
  else console.error(`No image for product-${key}.jpg`)
  if (menAlts.has(i)) {
    const alt = pickFromPools(priorityOrder.men, usedSet)
    if (alt) assignments[`product-${key}alt.jpg`] = alt
    else console.error(`No image for product-${key}alt.jpg`)
  }
}

// Children products (c-1 to c-24)
for (let i = 1; i <= 24; i++) {
  const key = `c-${i}`
  const main = pickFromPools(priorityOrder.children, usedSet)
  if (main) assignments[`product-${key}.jpg`] = main
  else console.error(`No image for product-${key}.jpg`)
}

// Unisex products (u-1 to u-10, u-7 has alt)
for (let i = 1; i <= 10; i++) {
  const key = `u-${i}`
  const main = pickFromPools(priorityOrder.unisex, usedSet)
  if (main) assignments[`product-${key}.jpg`] = main
  else console.error(`No image for product-${key}.jpg`)
}
{ // u-7 alt
  const alt = pickFromPools(priorityOrder.unisex, usedSet)
  if (alt) assignments['product-u-7alt.jpg'] = alt
  else console.error('No image for product-u-7alt.jpg')
}

console.log(`\nAssigned ${Object.keys(assignments).length} images`)

// ── 4. Verify all expected patterns are covered ──
const expectedPatterns = []
for (let i = 1; i <= 86; i++) {
  expectedPatterns.push(`product-w-${i}.jpg`)
  if (womenAlts.has(i)) expectedPatterns.push(`product-w-${i}alt.jpg`)
}
for (let i = 1; i <= 35; i++) {
  expectedPatterns.push(`product-m-${i}.jpg`)
  if (menAlts.has(i)) expectedPatterns.push(`product-m-${i}alt.jpg`)
}
for (let i = 1; i <= 24; i++) {
  expectedPatterns.push(`product-c-${i}.jpg`)
}
for (let i = 1; i <= 10; i++) {
  expectedPatterns.push(`product-u-${i}.jpg`)
}
expectedPatterns.push('product-u-7alt.jpg')

const missing = expectedPatterns.filter(f => !assignments[f])
if (missing.length > 0) {
  console.log(`\nMissing assignments (${missing.length}):`)
  missing.forEach(f => console.log(`  ${f}`))
} else {
  console.log('All expected patterns assigned ✓')
}

// ── 5. Save mapping to JSON ──
const mappingPath = path.join(__dirname, '..', 'reference-image-mapping.json')
const mapping = {}
for (const [target, sourceName] of Object.entries(assignments)) {
  const img = allImages.find(i => i.name === sourceName)
  mapping[target] = { source: sourceName, sourcePath: img ? img.fullPath : null }
}
fs.writeFileSync(mappingPath, JSON.stringify(mapping, null, 2))
console.log(`\nMapping saved to ${mappingPath}`)
