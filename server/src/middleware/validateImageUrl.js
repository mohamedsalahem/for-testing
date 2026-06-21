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

function validateImageUrls(obj, path = '') {
  if (!obj || typeof obj !== 'object') return []
  const errors = []
  for (const [key, value] of Object.entries(obj)) {
    const keyPath = path ? `${path}.${key}` : key
    if (typeof value === 'string' && (key.toLowerCase().includes('image') || key.toLowerCase().includes('url') || key.toLowerCase().includes('logo'))) {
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
