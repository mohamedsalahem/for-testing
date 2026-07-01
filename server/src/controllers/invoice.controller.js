const invoiceService = require('../services/invoice.service')
const { invoiceToDTO } = require('../dto/invoice.dto')

async function getById(req, res) {
  try {
    const invoice = await invoiceService.getInvoice(req.params.id)
    if (invoice.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' })
    }
    res.json(invoiceToDTO(invoice))
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error fetching invoice: ' + err.message)
    res.status(500).json({ error: 'Failed to load invoice' })
  }
}

async function getByOrder(req, res) {
  try {
    const invoice = await invoiceService.getInvoiceByOrder(req.params.orderId)
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' })
    if (invoice.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' })
    }
    res.json(invoiceToDTO(invoice))
  } catch (err) {
    req.log.error('Error fetching invoice by order: ' + err.message)
    res.status(500).json({ error: 'Failed to load invoice' })
  }
}

async function download(req, res) {
  try {
    const invoice = await invoiceService.getInvoice(req.params.id)
    if (invoice.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' })
    }
    const filePath = await invoiceService.generateInvoicePDF(invoice.id)
    const filename = `${invoice.invoiceNumber}.pdf`
    res.download(filePath, filename)
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message })
    req.log.error('Error downloading invoice: ' + err.message)
    res.status(500).json({ error: 'Failed to download invoice' })
  }
}

module.exports = { getById, getByOrder, download }
