/**
 * Swaps images as requested:
 * - "Fashion as seen by" images → "Latest Brands" (8 big lifestyle photos → brands/)
 * - Brand section gets the 8 large images + SVG text logos for remaining
 * - Influencers get headerMenu category photos (best available)
 *
 * Run: node scripts/swap-homepage-images.js
 */

const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const IMG_DIR = path.join(ROOT, 'client', 'public', 'images')
const REF_DIR = path.join(ROOT, 'references', 'refernce')

function checkFormat(filePath) {
  if (!fs.existsSync(filePath)) return 'MISSING'
  const buf = fs.readFileSync(filePath)
  if (buf[0] === 0xFF && buf[1] === 0xD8) return 'JPEG'
  if (buf[0] === 0x89 && buf[1] === 0x50) return 'PNG'
  if (buf.slice(0, 4).toString() === 'RIFF') return 'WEBP'
  const first = buf.slice(0, 20).toString('ascii')
  if (first.includes('<svg') || first.includes('<?xml')) return 'SVG'
  return `UNKNOWN`
}

// ── Collect headerMenu images from references ──
const dirs = fs.readdirSync(REF_DIR, { withFileTypes: true })
  .filter(d => d.isDirectory() && d.name.endsWith('_files'))

const headerMenuMap = {}
for (const dir of dirs) {
  const fullPath = path.join(REF_DIR, dir.name)
  const files = fs.readdirSync(fullPath)
  for (const f of files) {
    if (f.startsWith('headerMenu_') && f.endsWith('.jpg')) {
      const fp = path.join(fullPath, f)
      if (!headerMenuMap[f]) headerMenuMap[f] = fp
    }
  }
}

const headerMenuFiles = Object.values(headerMenuMap).sort(
  (a, b) => fs.statSync(a).size - fs.statSync(b).size
)
console.log(`Found ${headerMenuFiles.length} unique headerMenu images`)

// ── Step 1: Swap brands ──
// The 8 big homepage images currently in influencers/ → now go to brands/
// Plus create SVG text logos for remaining brands

const bigImages = [
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\5.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\409.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\95.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\508.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\579.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\103.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\16.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\21.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\337.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\76.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\118.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\2.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\52.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\70.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\1483.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\1500.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\2430.jpg",
  "D:\\1a-Imkang\\Eecommerce\\family-spirit\\references\\refernce\\SPARTOO _ Shoes, bags and clothes _ Free delivery _Delivery to U.S. _ $29.99_files\\30499.jpg",
]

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

console.log('\n--- Brands ---')
let bigIdx = 0
for (const name of brandNames) {
  const target = path.join(IMG_DIR, 'brands', `${name}.png`)
  if (bigIdx < bigImages.length && fs.existsSync(bigImages[bigIdx])) {
    fs.copyFileSync(bigImages[bigIdx], target)
    const size = fs.statSync(target).size
    console.log(`  ${name}.png: from lifestyle photo (${size} bytes)`)
    bigIdx++
  } else {
    // SVG text logo
    const display = displayNames[name] || name.charAt(0).toUpperCase() + name.slice(1)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="310" viewBox="0 0 640 310">
  <rect width="640" height="310" fill="${brandColors[name] || '#f5f5f5'}" rx="8"/>
  <text x="320" y="165" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${display}</text>
</svg>`
    fs.writeFileSync(target, svg)
    console.log(`  ${name}.png: SVG text logo (${display})`)
  }
}

// ── Step 2: Fix influencers (8 files) ──
// Use headerMenu images (real category photos, 13-32KB each)
console.log('\n--- Influencers ---')
const headerSorted = headerMenuFiles.sort((a, b) => fs.statSync(a).size - fs.statSync(b).size)
for (let i = 1; i <= 8; i++) {
  const target = path.join(IMG_DIR, 'influencers', `influencer-${i}.jpg`)
  if (headerSorted[i - 1]) {
    fs.copyFileSync(headerSorted[i - 1], target)
    const size = fs.statSync(target).size
    console.log(`  influencer-${i}.jpg: ${checkFormat(target)} (${size} bytes)`)
  } else {
    console.log(`  influencer-${i}.jpg: NO SOURCE AVAILABLE`)
  }
}

console.log('\nDone!')
