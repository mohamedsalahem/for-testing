const usersService = require('../../services/users.service')

async function listUsers(req, res) {
  try {
    const users = await usersService.getAllUsers()
    res.json(users)
  } catch (err) {
    console.error('Error listing users:', err)
    res.status(500).json({ error: 'Failed to load users' })
  }
}

module.exports = { listUsers }
