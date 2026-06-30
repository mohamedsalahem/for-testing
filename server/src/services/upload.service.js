const multer = require('multer')
const path = require('path')
const fs = require('fs')
const crypto = require('crypto')
const sharp = require('sharp')
const { AppError } = require('../utils/AppError')

const UPLOAD_DIR = path.resolve(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads')
const MAX_FILE_SIZE = parseInt(process.env.UPLOAD_MAX_FILE_SIZE || String(5 * 1024 * 1024), 10)
const ALLOWED_TYPES = (process.env.UPLOAD_ALLOWED_TYPES || 'image/jpeg,image/png,image/webp,image/gif').split(',')
const WEBP_QUALITY = parseInt(process.env.UPLOAD_WEBP_QUALITY || '80', 10)
const RESPONSIVE_WIDTHS = (process.env.UPLOAD_RESPONSIVE_WIDTHS || '400,800,1200').split(',').map(Number).filter(Boolean)

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg'
    const name = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`
    cb(null, name)
  },
})

function fileFilter(req, file, cb) {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new AppError(`Invalid file type: ${file.mimetype}. Allowed: ${ALLOWED_TYPES.join(', ')}`, 400))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
})

async function optimizeImage(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  const baseName = path.basename(filePath, ext)
  const dir = path.dirname(filePath)
  const webpPath = path.join(dir, `${baseName}.webp`)

  try {
    const metadata = await sharp(filePath).metadata()

    await sharp(filePath)
      .webp({ quality: WEBP_QUALITY })
      .toFile(webpPath)

    for (const width of RESPONSIVE_WIDTHS) {
      if (metadata.width > width) {
        const resizedPath = path.join(dir, `${baseName}-w${width}.webp`)
        await sharp(filePath)
          .resize({ width, withoutEnlargement: true })
          .webp({ quality: WEBP_QUALITY })
          .toFile(resizedPath)
      }
    }

    return { webp: `${baseName}.webp` }
  } catch (err) {
    console.error(`Image optimization failed for ${filePath}:`, err.message)
    return {}
  }
}

function getUploadUrl(filename) {
  const baseUrl = process.env.UPLOAD_BASE_URL || `/uploads`
  return `${baseUrl}/${filename}`
}

function deleteFile(filename) {
  const filePath = path.join(UPLOAD_DIR, filename)
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath)
  }
  const webpPath = path.join(UPLOAD_DIR, `${path.parse(filename).name}.webp`)
  if (fs.existsSync(webpPath)) {
    fs.unlinkSync(webpPath)
  }
  for (const width of RESPONSIVE_WIDTHS) {
    const resizedPath = path.join(UPLOAD_DIR, `${path.parse(filename).name}-w${width}.webp`)
    if (fs.existsSync(resizedPath)) {
      fs.unlinkSync(resizedPath)
    }
  }
}

module.exports = { upload, optimizeImage, getUploadUrl, deleteFile, UPLOAD_DIR }
