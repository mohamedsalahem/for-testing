const cloudinary = require('cloudinary').v2
const { Readable } = require('stream')
const crypto = require('crypto')
const path = require('path')

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const FOLDER = process.env.CLOUDINARY_FOLDER || 'family-spirit'
const DEFAULT_TRANSFORMATIONS = {
  quality: 'auto',
  fetch_format: 'auto',
}

function publicIdFromUrl(url) {
  if (!url || !url.includes('cloudinary')) return null
  const parts = url.split('/')
  const fileWithExt = parts[parts.length - 1]
  const folderSection = parts.slice(parts.indexOf('upload') + 2).join('/')
  const publicId = folderSection.replace(/\.[^.]+$/, '')
  return publicId || null
}

async function uploadImage(fileBuffer, options = {}) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || FOLDER,
        public_id: options.publicId || `img-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
        resource_type: 'image',
        ...DEFAULT_TRANSFORMATIONS,
        transformation: [
          { width: options.width || 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) return reject(new Error(`Cloudinary upload failed: ${error.message}`))
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
        })
      }
    )
    const bufferStream = Readable.from(fileBuffer)
    bufferStream.pipe(uploadStream)
  })
}

async function uploadImages(files, options = {}) {
  const results = []
  for (const file of files) {
    const result = await uploadImage(file.buffer || file, options)
    results.push(result)
  }
  return results
}

async function replaceImage(oldPublicId, fileBuffer, options = {}) {
  if (oldPublicId) {
    await deleteImage(oldPublicId).catch(() => {})
  }
  return uploadImage(fileBuffer, { ...options, publicId: oldPublicId || undefined })
}

async function deleteImage(publicId) {
  if (!publicId) return
  return new Promise((resolve, reject) => {
    cloudinary.uploader.destroy(publicId, { resource_type: 'image' }, (error, result) => {
      if (error) return reject(new Error(`Cloudinary delete failed: ${error.message}`))
      resolve(result)
    })
  })
}

async function deleteImages(publicIds) {
  const results = []
  for (const publicId of publicIds) {
    if (publicId) {
      const result = await deleteImage(publicId).catch(() => null)
      results.push(result)
    }
  }
  return results
}

async function getImageUrl(publicId, options = {}) {
  if (!publicId) return null
  return cloudinary.url(publicId, {
    ...DEFAULT_TRANSFORMATIONS,
    width: options.width || 800,
    crop: 'limit',
  })
}

function getOptimizedUrl(url, options = {}) {
  if (!url || !url.includes('cloudinary')) return url
  const width = options.width || 400
  const quality = options.quality || 'auto'
  return url.replace('/upload/', `/upload/w_${width},q_${quality},f_auto/`)
}

function getThumbnailUrl(url) {
  return getOptimizedUrl(url, { width: 150 })
}

module.exports = {
  uploadImage,
  uploadImages,
  replaceImage,
  deleteImage,
  deleteImages,
  getImageUrl,
  getOptimizedUrl,
  getThumbnailUrl,
  publicIdFromUrl,
  cloudinary,
}
