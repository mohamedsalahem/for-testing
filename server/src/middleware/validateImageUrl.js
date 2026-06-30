/**
 * Image URL validation middleware.
 * Rejects any request containing external image URLs.
 */
const ALLOWED_IMAGE_PATTERNS = [
  /^\/images\//,
  /^\/uploads\//,
]

function isLocalImageUrl(url) {
  if (!url || typeof url !== 'string') return true
  return ALLOWED_IMAGE_PATTERNS.some((pattern) => pattern.test(url))
}

const IMAGE_KEY_PATTERNS = [
  /^image$/i, /^imageurl$/i, /^image_mobile$/i, /^logo$/i, /^logoUrl$/i,
  /^heroimage$/i, /^hero_image$/i,
]

function isImageField(key) {
  return IMAGE_KEY_PATTERNS.some((p) => p.test(key))
}

function validateImageUrls(obj, path = '') {
  if (!obj || typeof obj !== 'object') return []
  const errors = []
  for (const [key, value] of Object.entries(obj)) {
    const keyPath = path ? `${path}.${key}` : key
    if (typeof value === 'string' && isImageField(key)) {
      if (value.startsWith('http://') || value.startsWith('https://')) {
        errors.push(`External URL rejected at ${keyPath}: ${value.slice(0, 80)}`)
      }
    } else if (typeof value === 'object' && value !== null) {
      errors.push(...validateImageUrls(value, keyPath))
    }
  }
  return errors
}

function imageUrlValidationMiddleware(req, res, next) {
  // Skip for admin routes — admin manages Cloudinary images
  if (req.path.startsWith('/admin')) return next()

  if (req.body && typeof req.body === 'object') {
    const errors = validateImageUrls(req.body)
    if (errors.length > 0) {
      return res.status(400).json({
        error: 'External image URLs are not allowed',
        details: errors,
      })
    }
  }
  next()
}

module.exports = { validateImageUrls, isLocalImageUrl, imageUrlValidationMiddleware }
