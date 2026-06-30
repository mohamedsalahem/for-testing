const prisma = require('../../db/prisma')
const cloudinaryService = require('../services/cloudinary.service')
const auditService = require('../../services/audit.service')

async function uploadImage(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' })

    const result = await cloudinaryService.uploadImage(req.file.buffer, {
      folder: process.env.CLOUDINARY_FOLDER || 'family-spirit/products',
    })

    auditService.log(req.admin?.id, 'UPLOAD', 'Image', result.publicId, { url: result.url }, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    req.log.error('Error uploading image: ' + err.message)
    res.status(500).json({ error: 'Failed to upload image' })
  }
}

async function uploadMultipleImages(req, res) {
  try {
    if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No files provided' })

    const buffers = req.files.map(f => f.buffer)
    const results = await cloudinaryService.uploadImages(buffers, {
      folder: process.env.CLOUDINARY_FOLDER || 'family-spirit/products',
    })

    auditService.log(req.admin?.id, 'UPLOAD', 'Image', 'multiple', { count: results.length }, req.ip).catch(() => {})
    res.json({ images: results })
  } catch (err) {
    req.log.error('Error uploading images: ' + err.message)
    res.status(500).json({ error: 'Failed to upload images' })
  }
}

async function replaceImage(req, res) {
  try {
    if (!req.file || !req.params.publicId) return res.status(400).json({ error: 'File and publicId required' })

    const result = await cloudinaryService.replaceImage(req.params.publicId, req.file.buffer, {
      folder: process.env.CLOUDINARY_FOLDER || 'family-spirit/products',
    })

    auditService.log(req.admin?.id, 'REPLACE', 'Image', result.publicId, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    req.log.error('Error replacing image: ' + err.message)
    res.status(500).json({ error: 'Failed to replace image' })
  }
}

async function deleteImage(req, res) {
  try {
    const { publicId } = req.params
    if (!publicId) return res.status(400).json({ error: 'publicId required' })

    await cloudinaryService.deleteImage(publicId)
    auditService.log(req.admin?.id, 'DELETE', 'Image', publicId, null, req.ip).catch(() => {})
    res.json({ message: 'Image deleted' })
  } catch (err) {
    req.log.error('Error deleting image: ' + err.message)
    res.status(500).json({ error: 'Failed to delete image' })
  }
}

async function deleteOrphaned(req, res) {
  try {
    const allImages = await prisma.productImage.findMany({ select: { url: true } })
    const dbPublicIds = new Set(
      allImages.map(img => cloudinaryService.publicIdFromUrl(img.url)).filter(Boolean)
    )

    const { resources } = await cloudinaryService.cloudinary.api.resources({
      type: 'upload',
      prefix: process.env.CLOUDINARY_FOLDER || 'family-spirit',
      max_results: 500,
    })

    const orphaned = resources.filter(r => !dbPublicIds.has(r.public_id))
    for (const asset of orphaned) {
      await cloudinaryService.deleteImage(asset.public_id)
    }

    auditService.log(req.admin?.id, 'CLEANUP', 'Image', 'orphaned', { count: orphaned.length }, req.ip).catch(() => {})
    res.json({ deleted: orphaned.length, orphaned: orphaned.map(o => o.public_id) })
  } catch (err) {
    req.log.error('Error cleaning orphaned images: ' + err.message)
    res.status(500).json({ error: 'Failed to clean orphaned images' })
  }
}

module.exports = { uploadImage, uploadMultipleImages, replaceImage, deleteImage, deleteOrphaned }
