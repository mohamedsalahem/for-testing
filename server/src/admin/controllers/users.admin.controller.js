const adminService = require('../services/admin.service')

async function list(req, res) {
  try {
    const result = await adminService.getUsers(req.query)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing users: ' + err.message)
    res.status(500).json({ error: 'Failed to load users' })
  }
}

async function getById(req, res) {
  try {
    const user = await adminService.getUserById(req.params.id)
    res.json(user)
  } catch (err) {
    if (err.message === 'User not found') return res.status(404).json({ error: err.message })
    req.log.error('Error fetching user: ' + err.message)
    res.status(500).json({ error: 'Failed to load user' })
  }
}

async function update(req, res) {
  try {
    const user = await adminService.updateUser(req.params.id, req.body)
    res.json(user)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'User not found' })
    req.log.error('Error updating user: ' + err.message)
    res.status(500).json({ error: 'Failed to update user' })
  }
}

async function remove(req, res) {
  try {
    const result = await adminService.deleteUser(req.params.id)
    res.json(result)
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'User not found' })
    req.log.error('Error deleting user: ' + err.message)
    res.status(500).json({ error: 'Failed to delete user' })
  }
}

module.exports = { list, getById, update, remove }
