const multer = require('multer')
const path = require('path')
const fs = require('fs')
const crypto = require('crypto')
const { AppError } = require('../utils/AppError')

const UPLOAD_DIR = path.resolve(__dirname, '..', '..', 'uploads')
const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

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

function getUploadUrl(filename) {
  const baseUrl = process.env.UPLOAD_BASE_URL || `/uploads`
  return `${baseUrl}/${filename}`
}

function deleteFile(filename) {
  const filePath = path.join(UPLOAD_DIR, filename)
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath)
  }
}

module.exports = { upload, getUploadUrl, deleteFile, UPLOAD_DIR }
