/**
 * Copies reference images to product images directory using the mapping JSON.
 *
 * Run: node scripts/copy-reference-images.js
 */

const fs = require('fs')
const path = require('path')

const PRODUCT_IMG_DIR = path.join(__dirname, '..', 'client', 'public', 'images', 'products')
const MAPPING_PATH = path.join(__dirname, '..', 'reference-image-mapping.json')

if (!fs.existsSync(MAPPING_PATH)) {
  console.error('Mapping file not found. Run map-reference-images.js first.')
  process.exit(1)
}

const mapping = JSON.parse(fs.readFileSync(MAPPING_PATH, 'utf-8'))

let copied = 0
let errors = 0

for (const [targetFilename, info] of Object.entries(mapping)) {
  const sourcePath = info.sourcePath
  const targetPath = path.join(PRODUCT_IMG_DIR, targetFilename)

  if (!fs.existsSync(sourcePath)) {
    console.error(`Source not found: ${sourcePath}`)
    errors++
    continue
  }

  try {
    fs.copyFileSync(sourcePath, targetPath)
    copied++
  } catch (err) {
    console.error(`Error copying ${sourcePath} -> ${targetPath}: ${err.message}`)
    errors++
  }
}

console.log(`\nDone: ${copied} images copied, ${errors} errors`)
