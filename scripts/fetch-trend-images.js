/**
 * Downloads Spartoo trend images from their CDN.
 *
 * Run: node scripts/fetch-trend-images.js
 */

const https = require('https')
const fs = require('fs')
const path = require('path')

const trends = [
  { id: 'trend-1', file: 'sunny-looks.jpg',    url: 'https://img.spartoo.eu/images/presse/tendances/main-1-33486.jpg', title: 'Sunny looks',      button: 'Shop' },
  { id: 'trend-2', file: 'summer-romance.jpg',  url: 'https://img.spartoo.eu/images/presse/tendances/main-1-33366.jpg', title: 'Summer romance',   button: 'Shop' },
  { id: 'trend-3', file: 'under-the-sea.jpg',   url: 'https://img.spartoo.eu/images/presse/tendances/main-1-33318.jpg', title: 'Under the sea',    button: 'Shop' },
  { id: 'trend-4', file: 'sportswear.jpg',      url: 'https://img.spartoo.eu/images/presse/tendances/main-1-33270.jpg', title: 'Sportswear',       button: 'Shop' },
  { id: 'trend-5', file: 'sporty-spirit.jpg',   url: 'https://img.spartoo.eu/images/presse/tendances/main-1-33222.jpg', title: 'Sporty spirit',    button: 'Shop' },
  { id: 'trend-6', file: 'summer-fashion.jpg',  url: 'https://img.spartoo.eu/images/presse/tendances/main-1-33174.jpg', title: 'Summer fashion',   button: 'Shop' },
  { id: 'trend-7', file: 'striped-clothing.jpg',url: 'https://img.spartoo.eu/images/presse/tendances/main-1-33126.jpg', title: 'Striped clothing', button: 'Shop' },
  { id: 'trend-8', file: 'boho-style.jpg',      url: 'https://img.spartoo.eu/images/presse/tendances/main-1-33078.jpg', title: 'Boho style',       button: "I've been won over" },
  { id: 'trend-9', file: 'flower-mania.jpg',    url: 'https://img.spartoo.eu/images/presse/tendances/main-1-33030.jpg', title: 'Flower mania',     button: 'Shop' },
  { id: 'trend-10',file: '90s-minimalist.jpg',  url: 'https://img.spartoo.eu/images/presse/tendances/main-1-32982.jpg', title: '90s minimalist',  button: 'See models' },
]

const outDir = path.join(__dirname, '..', 'client', 'public', 'images', 'trends')
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

let done = 0

function download(trend) {
  return new Promise((resolve, reject) => {
    const filePath = path.join(outDir, trend.file)
    const file = fs.createWriteStream(filePath)
    https.get(trend.url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} for ${trend.url}`))
        return
      }
      res.pipe(file)
      file.on('finish', () => {
        file.close()
        const size = fs.statSync(filePath).size
        console.log(`  ${trend.file} (${size} bytes)`)
        resolve()
      })
    }).on('error', (err) => {
      fs.unlinkSync(filePath)
      reject(err)
    })
  })
}

;(async () => {
  console.log('Downloading trend images...')
  for (const t of trends) {
    try {
      await download(t)
      done++
    } catch (err) {
      console.error(`  FAILED ${t.file}: ${err.message}`)
    }
  }
  console.log(`\n${done}/${trends.length} images downloaded`)
})()
