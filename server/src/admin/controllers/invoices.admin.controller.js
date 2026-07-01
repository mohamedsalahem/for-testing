const invoiceService = require('../../services/invoice.service')
const auditService = require('../../services/audit.service')

async function list(req, res) {
  try {
    const { page, limit, search, status, from, to } = req.query
    const result = await invoiceService.getInvoices({ page, limit, search, status, from, to })
    res.json(result)
  } catch (err) {
    req.log.error('Error listing invoices: ' + err.message)
    res.status(500).json({ error: 'Failed to load invoices' })
  }
}

async function getById(req, res) {
  try {
    const invoice = await invoiceService.getInvoice(req.params.id)
    res.json(invoice)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error fetching invoice: ' + err.message)
    res.status(500).json({ error: 'Failed to load invoice' })
  }
}

async function download(req, res) {
  try {
    const invoice = await invoiceService.getInvoice(req.params.id)
    const filePath = await invoiceService.generateInvoicePDF(invoice.id)
    const filename = `${invoice.invoiceNumber}.pdf`
    res.download(filePath, filename)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error downloading invoice: ' + err.message)
    res.status(500).json({ error: 'Failed to download invoice' })
  }
}

async function regenerate(req, res) {
  try {
    const filePath = await invoiceService.regenerateInvoice(req.params.id)
    auditService.log(req.admin?.id, 'REGENERATE', 'Invoice', req.params.id, null, req.ip).catch(() => {})
    res.json({ message: 'Invoice regenerated', path: filePath })
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error regenerating invoice: ' + err.message)
    res.status(500).json({ error: 'Failed to regenerate invoice' })
  }
}

module.exports = { list, getById, download, regenerate }
