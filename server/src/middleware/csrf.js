const { createModuleLogger } = require('../utils/logger')

const log = createModuleLogger('csrf')

const MUTATION_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE']

const EXEMPT_PATHS = ['/admin/upload']

function csrfProtection(req, res, next) {
  if (!MUTATION_METHODS.includes(req.method)) {
    return next()
  }

  // JWT Bearer tokens are not automatically sent by browsers (no CSRF risk)
  // Skip Content-Type check when Bearer token is present
  if (req.headers.authorization?.startsWith('Bearer ')) {
    return next()
  }

  if (EXEMPT_PATHS.some(p => req.path.startsWith(p))) {
    return next()
  }

  const contentType = req.headers['content-type'] || ''
  if (!contentType.startsWith('application/json')) {
    log.warn(`CSRF check failed: ${req.method} ${req.path} - invalid Content-Type: ${contentType}`)
    return res.status(400).json({ error: 'Invalid Content-Type. Expected application/json.' })
  }

  next()
}

module.exports = { csrfProtection }
