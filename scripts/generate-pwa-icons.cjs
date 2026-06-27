const sharp = require('../server/node_modules/sharp')
const path = require('path')
const fs = require('fs')

const SIZES = [192, 512]
const SVG_PATH = path.resolve(__dirname, '..', 'client', 'public', 'favicon.svg')
const OUT_DIR = path.resolve(__dirname, '..', 'client', 'public', 'pwa-icons')

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true })
}

async function generate() {
  const svgBuffer = fs.readFileSync(SVG_PATH)
  const svgString = svgBuffer.toString()
  // Make the SVG viewbox larger and add a white background circle for better visibility
  const paddedSvg = svgString.replace(
    '<svg',
    '<svg style="background:white;border-radius:50%"'
  )

  for (const size of SIZES) {
    const outPath = path.join(OUT_DIR, `icon-${size}x${size}.png`)
    await sharp(Buffer.from(paddedSvg))
      .resize(size, size)
      .png()
      .toFile(outPath)
    console.log(`Generated ${outPath} (${size}x${size})`)
  }
}

generate().catch(err => {
  console.error('Icon generation failed:', err)
  process.exit(1)
})
