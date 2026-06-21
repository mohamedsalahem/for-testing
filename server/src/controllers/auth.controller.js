const authService = require('../services/auth.service')

async function register(req, res) {
  try {
    const guestId = req.headers['x-guest-id']
    const { token, user } = await authService.register(req.body, guestId)
    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, address: user.address },
    })
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 409) return res.status(409).json({ error: err.message })
    console.error('Error registering user:', err)
    res.status(500).json({ error: 'Failed to register' })
  }
}

async function login(req, res) {
  try {
    const guestId = req.headers['x-guest-id']
    const { token, user } = await authService.login(req.body.email, req.body.password, guestId)
    res.json({
      token,
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, address: user.address },
    })
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    if (err.status === 401) return res.status(401).json({ error: err.message })
    console.error('Error logging in:', err)
    res.status(500).json({ error: 'Failed to login' })
  }
}

async function googleLogin(req, res) {
  try {
    const { token, user } = await authService.googleLogin(req.body.credential)
    res.json({
      token,
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, address: user.address },
    })
  } catch (err) {
    if (err.status === 401) return res.status(401).json({ error: err.message })
    console.error('Error with Google login:', err)
    res.status(500).json({ error: 'Google login failed' })
  }
}

async function logout(req, res) {
  res.json({ message: 'Logged out' })
}

async function getMe(req, res) {
  try {
    const user = await authService.getProfile(req.user.id)
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json({ user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, address: user.address } })
  } catch (err) {
    console.error('Error fetching profile:', err)
    res.status(500).json({ error: 'Failed to fetch profile' })
  }
}

async function updateMe(req, res) {
  try {
    const user = await authService.updateProfile(req.user.id, req.body)
    res.json({ user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, address: user.address } })
  } catch (err) {
    console.error('Error updating profile:', err)
    res.status(500).json({ error: 'Failed to update profile' })
  }
}

async function requestPasswordReset(req, res) {
  try {
    const result = await authService.requestPasswordReset(req.body.email)
    res.json(result)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    console.error('Error requesting password reset:', err)
    res.status(500).json({ error: 'Failed to process request' })
  }
}

async function resetPassword(req, res) {
  try {
    const result = await authService.resetPassword(req.body.token, req.body.password)
    res.json(result)
  } catch (err) {
    if (err.status === 501) return res.status(501).json({ error: err.message })
    console.error('Error resetting password:', err)
    res.status(500).json({ error: 'Failed to reset password' })
  }
}

module.exports = { register, login, googleLogin, logout, getMe, updateMe, requestPasswordReset, resetPassword }
