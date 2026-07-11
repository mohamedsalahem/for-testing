/**
 * Replaces influencer and trend images with distinct image sets.
 * Influencers → product photos (shopping bag/homepage)
 * Trends → guide images + webp banners + distinct headerMenu images
 *
 * Run: node scripts/fix-sections.js
 */

const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const IMG_DIR = path.join(ROOT, 'client', 'public', 'images')
const REF_DIR = path.join(ROOT, 'references', 'refernce')
const SNAP_DIR = path.join(ROOT, 'references', 'snapshot', 'images')

// ── Collect product images from shopping bag and homepage ──
const dirs = fs.readdirSync(REF_DIR, { withFileTypes: true })
  .filter(d => d.isDirectory() && d.name.endsWith('_files'))

const productCandidates = []  // { name, path, size }
const guideFiles = []
const sbanFiles = []
const headerMenuUnused = []

for (const dir of dirs) {
  const fullPath = path.join(REF_DIR, dir.name)
  const files = fs.readdirSync(fullPath)
  const name = dir.name.toLowerCase()

  for (const f of files) {
    const fp = path.join(fullPath, f)
    if (!fs.statSync(fp).isFile()) continue
    const ext = path.extname(f).toLowerCase()

    // Product images: 350_A or 350_B from any page
    if (/^\d+_350_[AB]\.jpg$/.test(f)) {
      productCandidates.push({ name: f, path: fp, size: fs.statSync(fp).size })
    }

    if (f.startsWith('guide_') && ext === '.jpg') guideFiles.push(fp)
    if (f.startsWith('sban-') && ext === '.jpg') sbanFiles.push(fp)
    if (f.startsWith('headerMenu_') && ext === '.jpg') headerMenuUnused.push(fp)
  }
}

// Deduplicate product candidates by filename
const seen = new Set()
const uniqueProducts = productCandidates.filter(p => {
  if (seen.has(p.name)) return false
  seen.add(p.name)
  return true
}).sort((a, b) => b.size - a.size)  // largest first

console.log(`Product candidates: ${uniqueProducts.length}`)
console.log(`Guide files: ${guideFiles.length}`)
console.log(`Sban files: ${sbanFiles.length}`)
console.log(`HeaderMenu files: ${headerMenuUnused.length}`)

// Pick 8 diverse products for influencers (different product IDs)
const usedIds = new Set()
const influencers = []
for (const p of uniqueProducts) {
  if (influencers.length >= 8) break
  const id = p.name.split('_')[0]
  if (!usedIds.has(id)) {
    usedIds.add(id)
    influencers.push(p)
  }
}
console.log(`\nPicked ${influencers.length} product images for influencers`)
influencers.forEach(p => console.log(`  ${p.name} (${p.size} bytes)`))

// Copy influencer images
console.log('\n--- Setting influencers ---')
for (let i = 0; i < 8; i++) {
  const target = path.join(IMG_DIR, 'influencers', `influencer-${i + 1}.jpg`)
  if (influencers[i]) {
    fs.copyFileSync(influencers[i].path, target)
    const size = fs.statSync(target).size
    console.log(`  influencer-${i + 1}.jpg: ${size} bytes (${influencers[i].name})`)
  }
}

// ── For trends: use guide images + sban images + home webp ──
const trendNames = ['summer', 'street', 'eco', 'leather', 'sport', 'evening', 'minimal', 'bold', 'vintage', 'beach']

// Deduplicate guide files by basename
const guideSeen = new Set()
const uniqueGuides = guideFiles.filter(fp => {
  const bn = path.basename(fp)
  if (guideSeen.has(bn)) return false
  guideSeen.add(bn)
  return true
})

// Collect webp files from snapshot
const snapWebp = []
if (fs.existsSync(SNAP_DIR)) {
  const snapFiles = fs.readdirSync(SNAP_DIR)
  for (const f of snapFiles) {
    const fp = path.join(SNAP_DIR, f)
    if (fs.statSync(fp).isFile() && f.endsWith('.webp') && fs.statSync(fp).size > 10000) {
      snapWebp.push(fp)
    }
  }
}

// Also find home_running.webp
let homeRunning = null
for (const dir of dirs) {
  const fp = path.join(REF_DIR, dir.name, 'home_running.webp')
  if (fs.existsSync(fp)) { homeRunning = fp; break }
}

// Build trend sources: guides (3) + sban (pick diverse ones) + home_running + snapshot webp
const trendSources = [
  ...uniqueGuides,
  ...sbanFiles,
]

if (homeRunning) trendSources.push(homeRunning)
trendSources.push(...snapWebp)

// Deduplicate trend sources by file size (quick uniqueness check)
const sizeSeen = new Set()
const uniqueTrendSources = trendSources.filter(fp => {
  const s = fs.statSync(fp).size
  if (sizeSeen.has(s)) return false
  sizeSeen.add(s)
  return true
})

console.log(`\nTrend sources available: ${uniqueTrendSources.length} (after dedup)`)

console.log('\n--- Setting trends ---')
for (let i = 0; i < 10; i++) {
  const target = path.join(IMG_DIR, 'trends', `${trendNames[i]}.jpg`)
  if (uniqueTrendSources[i]) {
    const src = uniqueTrendSources[i]
    const buf = fs.readFileSync(src)
    fs.writeFileSync(target, buf)
    const size = fs.statSync(target).size
    console.log(`  ${trendNames[i]}.jpg: ${size} bytes (from ${path.basename(src)})`)
  } else {
    console.log(`  ${trendNames[i]}.jpg: NO SOURCE`)
  }
}

console.log('\nDone!')
