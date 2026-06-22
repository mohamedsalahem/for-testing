const pageService = require('../../services/page.service')
const auditService = require('../../services/audit.service')

async function listPages(req, res) {
  try {
    const { page, limit } = req.query
    const result = await pageService.listPages(page, limit)
    res.json(result)
  } catch (err) {
    req.log.error('Error listing pages: ' + err.message)
    res.status(500).json({ error: 'Failed to load pages' })
  }
}

async function createPage(req, res) {
  try {
    const page = await pageService.createPage(req.body)
    auditService.log(req.user?.id, 'CREATE', 'Page', page.id, { title: page.title }, req.ip).catch(() => {})
    res.status(201).json(page)
  } catch (err) {
    if (err.status === 409) return res.status(409).json({ error: err.message })
    req.log.error('Error creating page: ' + err.message)
    res.status(500).json({ error: 'Failed to create page' })
  }
}

async function updatePage(req, res) {
  try {
    const page = await pageService.updatePage(req.params.id, req.body)
    auditService.log(req.user?.id, 'UPDATE', 'Page', page.id, { title: page.title }, req.ip).catch(() => {})
    res.json(page)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    if (err.status === 409) return res.status(409).json({ error: err.message })
    req.log.error('Error updating page: ' + err.message)
    res.status(500).json({ error: 'Failed to update page' })
  }
}

async function deletePage(req, res) {
  try {
    const result = await pageService.deletePage(req.params.id)
    auditService.log(req.user?.id, 'DELETE', 'Page', req.params.id, null, req.ip).catch(() => {})
    res.json(result)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error deleting page: ' + err.message)
    res.status(500).json({ error: 'Failed to delete page' })
  }
}

module.exports = { listPages, createPage, updatePage, deletePage }
