const { createModuleLogger } = require('../utils/logger')

const log = createModuleLogger('csrf')

const MUTATION_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE']

function csrfProtection(req, res, next) {
  if (!MUTATION_METHODS.includes(req.method)) {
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
