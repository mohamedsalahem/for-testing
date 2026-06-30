const authService = require('../../services/auth.service')
const prisma = require('../../db/prisma')

async function login(req, res) {
  try {
    const { email, password } = req.body
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || user.role !== 'admin') {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    const result = await authService.login(email, password)
    res.json({
      token: result.token,
      refreshToken: result.refreshToken,
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
    })
  } catch (err) {
    if (err.status === 401) return res.status(401).json({ error: err.message })
    res.status(500).json({ error: err.message })
  }
}

async function getProfile(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.admin.id },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true },
    })
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json({ user })
  } catch (err) {
    req.log.error('Admin profile error: ' + err.message)
    res.status(500).json({ error: 'Failed to fetch profile' })
  }
}

async function validateSession(req, res) {
  res.json({ valid: true, user: { id: req.admin.id, email: req.admin.email, role: req.admin.role } })
}

async function refresh(req, res) {
  try {
    if (!req.body.refreshToken) {
      return res.status(400).json({ error: 'Refresh token required' })
    }
    const result = await authService.refreshTokens(req.body.refreshToken)
    if (result.user.role !== 'admin') {
      return res.status(401).json({ error: 'Invalid admin session' })
    }
    res.json({
      token: result.token,
      refreshToken: result.refreshToken,
    })
  } catch (err) {
    if (err.status === 401) return res.status(401).json({ error: err.message })
    req.log.error('Admin refresh error: ' + err.message)
    res.status(500).json({ error: 'Failed to refresh token' })
  }
}

module.exports = { login, getProfile, validateSession, refresh }
