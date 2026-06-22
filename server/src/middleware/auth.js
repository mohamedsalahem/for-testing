const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required')
}

if (process.env.NODE_ENV !== 'test') {
  const INSECURE_PLACEHOLDERS = [
    'your-production-jwt-secret-here-change-me',
    'your-production-jwt-secret',
    'changeme',
    'secret',
    'test-secret',
    'test-jwt-secret-do-not-use-in-production',
  ]

  if (INSECURE_PLACEHOLDERS.includes(JWT_SECRET.trim().toLowerCase())) {
    console.error(`[FATAL] JWT_SECRET is set to an insecure placeholder value: "${JWT_SECRET}"`)
    console.error('[FATAL] Generate a cryptographically strong secret and set it in your environment.')
    console.error('[FATAL] Example: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"')
    process.exit(1)
  }
}

function authenticate(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  const token = header.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

function optionalAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    req.user = null
    return next()
  }

  const token = header.split(' ')[1]
  try {
    req.user = jwt.verify(token, JWT_SECRET)
  } catch {
    req.user = null
  }
  next()
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' })
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' })
    }
    next()
  }
}

module.exports = { authenticate, optionalAuth, requireRole, JWT_SECRET }
