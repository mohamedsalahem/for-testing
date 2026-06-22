const usersService = require('../../services/users.service')

async function listUsers(req, res) {
  try {
    const { page, limit } = req.query
    const result = await usersService.getAllUsers(page, limit)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing users: ' + err.message)
    res.status(500).json({ error: 'Failed to load users' })
  }
}

module.exports = { listUsers }
