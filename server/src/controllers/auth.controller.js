const authService = require('../services/auth.service')
const { userToDTO } = require('../dto/user.dto')
const { createLogger } = require('../utils/logger')

async function register(req, res) {
  const log = createLogger(req)
  try {
    const guestId = req.headers['x-guest-id']
    const result = await authService.register(req.body, guestId)
    res.status(201).json({
      token: result.token,
      refreshToken: result.refreshToken,
      user: userToDTO(result.user),
    })
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 409) return res.status(409).json({ error: err.message })
    log.error('Error registering user: ' + err.message)
    res.status(500).json({ error: 'Failed to register' })
  }
}

async function login(req, res) {
  const log = createLogger(req)
  try {
    const guestId = req.headers['x-guest-id']
    const result = await authService.login(req.body.email, req.body.password, guestId)
    res.json({
      token: result.token,
      refreshToken: result.refreshToken,
      user: userToDTO(result.user),
    })
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 401) return res.status(401).json({ error: err.message })
    log.error('Error logging in: ' + err.message)
    res.status(500).json({ error: 'Failed to login' })
  }
}

async function googleLogin(req, res) {
  const log = createLogger(req)
  try {
    const guestId = req.headers['x-guest-id'] || null
    const result = await authService.googleLogin(req.body.credential, guestId)
    res.json({
      token: result.token,
      refreshToken: result.refreshToken,
      user: userToDTO(result.user),
    })
  } catch (err) {
    if (err.status === 401) return res.status(401).json({ error: err.message })
    log.error('Error with Google login: ' + err.message)
    res.status(500).json({ error: 'Google login failed' })
  }
}

async function refresh(req, res) {
  const log = createLogger(req)
  try {
    const result = await authService.refreshTokens(req.body.refreshToken)
    res.json({
      token: result.token,
      refreshToken: result.refreshToken,
    })
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 401) return res.status(401).json({ error: err.message })
    log.error('Error refreshing token: ' + err.message)
    res.status(500).json({ error: 'Failed to refresh token' })
  }
}

async function logout(req, res) {
  const log = createLogger(req)
  try {
    const refreshToken = req.body.refreshToken || null
    const userId = req.user ? req.user.id : null
    const result = await authService.logout(userId, refreshToken)
    res.json(result)
  } catch (err) {
    log.error('Error during logout: ' + err.message)
    res.status(500).json({ error: 'Failed to logout' })
  }
}

async function getMe(req, res) {
  const log = createLogger(req)
  try {
    const user = await authService.getProfile(req.user.id)
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json({ user: userToDTO(user) })
  } catch (err) {
    log.error('Error fetching profile: ' + err.message)
    res.status(500).json({ error: 'Failed to fetch profile' })
  }
}

async function updateMe(req, res) {
  const log = createLogger(req)
  try {
    const user = await authService.updateProfile(req.user.id, req.body)
    res.json({ user: userToDTO(user) })
  } catch (err) {
    log.error('Error updating profile: ' + err.message)
    res.status(500).json({ error: 'Failed to update profile' })
  }
}

async function requestPasswordReset(req, res) {
  const log = createLogger(req)
  try {
    const result = await authService.requestPasswordReset(req.body.email)
    res.json(result)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    log.error('Error requesting password reset: ' + err.message)
    res.status(500).json({ error: 'Failed to process request' })
  }
}

async function resetPassword(req, res) {
  const log = createLogger(req)
  try {
    const result = await authService.resetPassword(req.body.token, req.body.password)
    res.json(result)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    log.error('Error resetting password: ' + err.message)
    res.status(500).json({ error: 'Failed to reset password' })
  }
}

async function getSecurityQuestions(req, res) {
  res.json(authService.SECURITY_QUESTIONS)
}

async function getRegisterData(req, res) {
  res.json(authService.getRegisterData())
}

async function verifySecurityAnswer(req, res) {
  const log = createLogger(req)
  try {
    const result = await authService.verifySecurityAnswer(req.body.email, req.body.answer)
    res.json(result)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 401) return res.status(401).json({ error: err.message })
    if (err.status === 429) return res.status(429).json({ error: err.message })
    log.error('Error verifying security answer: ' + err.message)
    res.status(500).json({ error: 'Failed to verify security answer' })
  }
}

async function changePassword(req, res) {
  const log = createLogger(req)
  try {
    const result = await authService.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword)
    res.json(result)
  } catch (err) {
    if (err.status === 401) return res.status(401).json({ error: err.message })
    log.error('Error changing password: ' + err.message)
    res.status(500).json({ error: 'Failed to change password' })
  }
}

async function deleteAccount(req, res) {
  const log = createLogger(req)
  try {
    const result = await authService.deleteAccount(req.user.id)
    res.json(result)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    log.error('Error deleting account: ' + err.message)
    res.status(500).json({ error: 'Failed to delete account' })
  }
}

module.exports = { register, login, googleLogin, refresh, logout, getMe, updateMe, changePassword, deleteAccount, requestPasswordReset, resetPassword, verifySecurityAnswer, getSecurityQuestions, getRegisterData }
