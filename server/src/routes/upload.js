const express = require('express')
const router = express.Router()
const { authenticate, requireRole } = require('../middleware/auth')
const { upload, optimizeImage, getUploadUrl } = require('../services/upload.service')
const prisma = require('../db/prisma')
const crypto = require('crypto')

router.post('/upload/product-image', authenticate, requireRole('admin'), (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'File too large. Max 5MB.' })
      return res.status(400).json({ error: err.message || 'Upload failed' })
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' })
    }

    try {
      optimizeImage(req.file.path)
      const url = getUploadUrl(req.file.filename)
      const image = await prisma.productImage.create({
        data: {
          id: `img-${crypto.randomUUID().slice(0, 8)}`,
          url,
          alt: req.body.alt || null,
          sortOrder: parseInt(req.body.sortOrder) || 0,
          productId: req.body.productId,
        },
      })
      res.status(201).json({ url, image })
    } catch (err) {
      req.log.error('Error saving product image: ' + err.message)
      res.status(500).json({ error: 'Failed to save image record' })
    }
  })
})

module.exports = router
