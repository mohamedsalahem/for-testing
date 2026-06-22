const addressService = require('../services/address.service')

async function list(req, res) {
  try {
    const addresses = await addressService.getAddresses(req.user.id)
    res.json(addresses)
  } catch (err) {
    req.log.error('Error listing addresses: ' + err.message)
    res.status(500).json({ error: 'Failed to load addresses' })
  }
}

async function create(req, res) {
  try {
    const address = await addressService.createAddress(req.user.id, req.body)
    res.status(201).json(address)
  } catch (err) {
    if (err.status === 400) return res.status(400).json({ error: err.message })
    req.log.error('Error creating address: ' + err.message)
    res.status(500).json({ error: 'Failed to create address' })
  }
}

async function update(req, res) {
  try {
    const address = await addressService.updateAddress(req.user.id, req.params.id, req.body)
    res.json(address)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    if (err.status === 400) return res.status(400).json({ error: err.message })
    req.log.error('Error updating address: ' + err.message)
    res.status(500).json({ error: 'Failed to update address' })
  }
}

async function remove(req, res) {
  try {
    const result = await addressService.deleteAddress(req.user.id, req.params.id)
    res.json(result)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error deleting address: ' + err.message)
    res.status(500).json({ error: 'Failed to delete address' })
  }
}

module.exports = { list, create, update, remove }
