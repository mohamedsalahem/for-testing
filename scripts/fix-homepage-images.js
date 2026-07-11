/**
 * Replaces SVG placeholder files (trends, influencers, banners, brands)
 * with real Spartoo reference images.
 *
 * Run: node scripts/fix-homepage-images.js
 */

const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const IMG_DIR = path.join(ROOT, 'client', 'public', 'images')

// ── Helper: check if file is an SVG masquerading as jpg/png ──
function isSvgPlaceholder(filePath) {
  if (!fs.existsSync(filePath)) return false
  const buf = fs.readFileSync(filePath)
  // SVG files start with "<svg" or "<?" (XML declaration)
  const firstBytes = buf.slice(0, 10).toString('ascii')
  return firstBytes.includes('<svg') || firstBytes.includes('<?xml') || firstBytes.startsWith('<\x00s\x00v\x00g')
}

function checkFormat(filePath) {
  if (!fs.existsSync(filePath)) return 'MISSING'
  const buf = fs.readFileSync(filePath)
  if (buf[0] === 0xFF && buf[1] === 0xD8) return 'JPEG'
  if (buf[0] === 0x89 && buf[1] === 0x50) return 'PNG'
  if (buf.slice(0, 4).toString() === 'RIFF') return 'WEBP'
  const first = buf.slice(0, 20).toString('ascii')
  if (first.includes('<svg') || first.includes('<?xml')) return 'SVG'
  return `UNKNOWN(${buf[0]},${buf[1]},${buf[2]},${buf[3]})`
}

// ── Source files from references ──
const REF_DIR = path.join(ROOT, 'references', 'refernce')
const SNAP_DIR = path.join(ROOT, 'references', 'snapshot', 'images')

function findFiles(dirname) {
  const result = {}
  const fullPath = path.join(REF_DIR, dirname)
  if (!fs.existsSync(fullPath)) return result
  const files = fs.readdirSync(fullPath)
  for (const f of files) {
    const fp = path.join(fullPath, f)
    if (fs.statSync(fp).isFile()) result[f] = fp
  }
  return result
}

// Collect files from relevant directories
const dirs = fs.readdirSync(REF_DIR, { withFileTypes: true })
  .filter(d => d.isDirectory() && d.name.endsWith('_files'))

let headerMenuFiles = []
let sbanFiles = []
let homepageProductFiles = []
let logoMarqueFiles = []
let responsibleFiles = []
let guideFiles = []
let allDirFiles = {}

for (const dir of dirs) {
  const files = findFiles(dir.name)
  Object.assign(allDirFiles, files)

  const name = dir.name.toLowerCase()
  for (const [f, fp] of Object.entries(files)) {
    if (f.startsWith('headerMenu_') && f.endsWith('.jpg')) headerMenuFiles.push(fp)
    if (f.startsWith('sban-') && f.endsWith('.jpg')) sbanFiles.push(fp)
    if (f.startsWith('logo-marque-') && f.endsWith('.jpg')) logoMarqueFiles.push(fp)
    if (f.startsWith('guide_') && f.endsWith('.jpg')) guideFiles.push(fp)
  }

  if (name.includes('responsible')) {
    for (const [f, fp] of Object.entries(files)) {
      if (['head.jpg', 'green.jpg', 'madeIn.jpg'].includes(f)) responsibleFiles.push(fp)
    }
  }

  if (name.includes('shoes, bags and clothes') || name.includes('homepage')) {
    for (const [f, fp] of Object.entries(files)) {
      // Grab product/lifestyle images (numeric named JPGs that aren't product detail angles)
      if (/^\d+\.jpg$/.test(f) && fs.statSync(fp).size > 30000) homepageProductFiles.push(fp)
    }
  }
}

// Also get images from snapshot
if (fs.existsSync(SNAP_DIR)) {
  const snapFiles = fs.readdirSync(SNAP_DIR)
  for (const f of snapFiles) {
    const fp = path.join(SNAP_DIR, f)
    if (fs.statSync(fp).isFile()) {
      // home_brand_*.webp
      if (f.startsWith('home_brand_') && f.endsWith('.webp')) {
        const target = path.join(IMG_DIR, f)
        if (!fs.existsSync(target) || isSvgPlaceholder(target)) {
          fs.copyFileSync(fp, target)
          console.log(`  Copied ${f} -> images/`)
        }
      }
    }
  }
}

console.log(`Found: ${headerMenuFiles.length} headerMenu, ${sbanFiles.length} sban, ${homepageProductFiles.length} homepage products, ${logoMarqueFiles.length} logo-marque, ${responsibleFiles.length} responsible, ${guideFiles.length} guide`)

// ── Replace trends (10 files) ──
const trendNames = ['summer', 'street', 'eco', 'leather', 'sport', 'evening', 'minimal', 'bold', 'vintage', 'beach']
const headerMenuSorted = headerMenuFiles.sort((a, b) => fs.statSync(a).size - fs.statSync(b).size)

console.log('\n--- Trends ---')
trendNames.forEach((name, i) => {
  const target = path.join(IMG_DIR, 'trends', `${name}.jpg`)
  const fmt = checkFormat(target)
  if (fmt === 'SVG' && headerMenuSorted[i]) {
    fs.copyFileSync(headerMenuSorted[i], target)
    const size = fs.statSync(target).size
    console.log(`  ${name}.jpg: ${fmt} -> ${checkFormat(target)} (${size} bytes)`)
  } else {
    console.log(`  ${name}.jpg: ${fmt} (skipped)`)
  }
})

// ── Replace banners (5 files) ──
const bannerMap = {
  'bags.jpg': null,
  'green.jpg': null,
  'eminence.jpg': null,
  'moony.jpg': null,
  'carlington.jpg': null,
}

// Best banner candidates: sban files + responsible images
const bannerSources = [
  ...sbanFiles.sort((a, b) => fs.statSync(a).size - fs.statSync(b).size),
  ...responsibleFiles,
]

console.log('\n--- Banners ---')
const bannerKeys = Object.keys(bannerMap)
bannerKeys.forEach((name, i) => {
  const target = path.join(IMG_DIR, 'banners', name)
  const fmt = checkFormat(target)
  if (fmt === 'SVG' && bannerSources[i]) {
    fs.copyFileSync(bannerSources[i], target)
    const size = fs.statSync(target).size
    console.log(`  ${name}: ${fmt} -> ${checkFormat(target)} (${size} bytes)`)
  } else {
    console.log(`  ${name}: ${fmt} (skipped)`)
  }
})

// ── Replace influencers (8 files) ──
console.log('\n--- Influencers ---')
const homeProductsSorted = homepageProductFiles.sort((a, b) => fs.statSync(a).size - fs.statSync(b).size)
for (let i = 1; i <= 8; i++) {
  const target = path.join(IMG_DIR, 'influencers', `influencer-${i}.jpg`)
  const fmt = checkFormat(target)
  if (fmt === 'SVG' && homeProductsSorted[i - 1]) {
    fs.copyFileSync(homeProductsSorted[i - 1], target)
    const size = fs.statSync(target).size
    console.log(`  influencer-${i}.jpg: ${fmt} -> ${checkFormat(target)} (${size} bytes)`)
  } else {
    console.log(`  influencer-${i}.jpg: ${fmt} (skipped or no source)`)
  }
}

// ── Replace brand logos (18 files) ──
// Use available logo-marque images + create simple SVG text logos for others
console.log('\n--- Brands ---')
const brandNames = ['adidas', 'birkenstock', 'converse', 'crocs', 'desigual', 'drmartens', 'geox', 'llbean', 'levis', 'new-balance', 'nike', 'only', 'puma', 'reebok', 'superga', 'tamaris', 'tommy', 'vans']
const brandColors = {
  adidas: '#000000', birkenstock: '#6B4226', converse: '#1A1A1A', crocs: '#00A651',
  desigual: '#C41230', drmartens: '#FAD02C', geox: '#003D7A', llbean: '#003D7A',
  levis: '#0C1F3A', 'new-balance': '#CF0036', nike: '#000000', only: '#000000',
  puma: '#000000', reebok: '#000000', superga: '#000000', tamaris: '#000000',
  tommy: '#004990', vans: '#000000',
}
const displayNames = {
  'new-balance': 'New Balance', drmartens: 'Dr. Martens', llbean: 'L.L.Bean',
}

// Map logo-marque files to brands (by numeric index)
const logoMarqueSorted = logoMarqueFiles.sort((a, b) => {
  const ma = path.basename(a).match(/(\d+)/)
  const mb = path.basename(b).match(/(\d+)/)
  return (ma ? parseInt(ma[1]) : 0) - (mb ? parseInt(mb[1]) : 0)
})

let logoIdx = 0
for (const name of brandNames) {
  const target = path.join(IMG_DIR, 'brands', `${name}.png`)
  const fmt = checkFormat(target)
  if (fmt !== 'SVG') {
    console.log(`  ${name}.png: ${fmt} (already real, skipped)`)
    continue
  }
  // Use a logo-marque image if available
  if (logoIdx < logoMarqueSorted.length) {
    const src = logoMarqueSorted[logoIdx]
    // Convert jpg to png by copying (extension mismatch but browser handles it)
    fs.copyFileSync(src, target)
    logoIdx++
    const size = fs.statSync(target).size
    console.log(`  ${name}.png: ${fmt} -> ${checkFormat(target)} (${size} bytes, from logo-marque)`)
  } else {
    // Create a simple text SVG
    const display = displayNames[name] || name.charAt(0).toUpperCase() + name.slice(1)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="310" viewBox="0 0 640 310">
  <rect width="640" height="310" fill="${brandColors[name] || '#f5f5f5'}" rx="8"/>
  <text x="320" y="165" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${display}</text>
</svg>`
    fs.writeFileSync(target, svg)
    console.log(`  ${name}.png: ${fmt} -> SVG text logo created (${display})`)
  }
}

// ── Also fix the extra homepage webp files from snapshot ──
console.log('\n--- Extra webp from snapshot ---')
if (fs.existsSync(SNAP_DIR)) {
  const snapFiles = fs.readdirSync(SNAP_DIR)
  let copied = 0
  for (const f of snapFiles) {
    if (f.endsWith('.webp')) {
      const src = path.join(SNAP_DIR, f)
      const dst = path.join(IMG_DIR, f)
      if (!fs.existsSync(dst)) {
        fs.copyFileSync(src, dst)
        copied++
        console.log(`  ${f} copied to images/`)
      }
    }
  }
  if (copied === 0) console.log('  No new webp files needed')
}

console.log('\nDone!')
