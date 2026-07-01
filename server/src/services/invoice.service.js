const prisma = require('../db/prisma')
const path = require('path')
const fs = require('fs')
const { AppError } = require('../utils/AppError')
const { createModuleLogger } = require('../utils/logger')

const log = createModuleLogger('invoice')

const INVOICES_DIR = path.resolve(__dirname, '..', '..', 'invoices')
if (!fs.existsSync(INVOICES_DIR)) {
  fs.mkdirSync(INVOICES_DIR, { recursive: true })
}

const PDF_DIR = path.join(INVOICES_DIR, 'pdf')
if (!fs.existsSync(PDF_DIR)) {
  fs.mkdirSync(PDF_DIR, { recursive: true })
}

function getNextInvoiceNumber() {
  const year = new Date().getFullYear()
  const seqPath = path.join(INVOICES_DIR, 'sequence.txt')
  let seq = 0
  try {
    const raw = fs.readFileSync(seqPath, 'utf8').trim()
    const [savedYear, savedSeq] = raw.split('-')
    if (savedYear === String(year)) {
      seq = parseInt(savedSeq, 10) || 0
    }
  } catch {}
  seq += 1
  fs.writeFileSync(seqPath, `${year}-${seq}`, 'utf8')
  const padded = String(seq).padStart(6, '0')
  return { invoiceNumber: `INV-${year}-${padded}`, seq }
}

async function createInvoice(orderId) {
  const existing = await prisma.invoice.findUnique({ where: { orderId } })
  if (existing) return existing

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      OrderItem: {
        select: {
          id: true, productId: true, productName: true, productImage: true,
          brandName: true, quantity: true, unitPrice: true, totalPrice: true,
          size: true, color: true, variantId: true,
        },
      },
      User: { select: { id: true, firstName: true, lastName: true, email: true, address: true } },
    },
  })
  if (!order) throw new AppError('Order not found', 404)

  const subtotal = order.subtotal
  const shipping = order.shipping
  const discount = order.discount ?? 0
  const total = order.total
  const tax = 0

  const { invoiceNumber } = getNextInvoiceNumber()

  const invoice = await prisma.invoice.create({
    data: {
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      invoiceNumber,
      orderId: order.id,
      userId: order.userId || '',
      subtotal,
      shipping,
      discount: discount,
      tax,
      total,
      currency: 'EUR',
      status: 'paid',
    },
  })

  return invoice
}

async function getInvoice(id) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      Order: {
        include: {
          OrderItem: {
            select: {
              id: true, productName: true, productImage: true, brandName: true,
              quantity: true, unitPrice: true, totalPrice: true, size: true, color: true,
            },
          },
          User: { select: { id: true, firstName: true, lastName: true, email: true, address: true } },
        },
      },
    },
  })
  if (!invoice) throw new AppError('Invoice not found', 404)
  return invoice
}

async function getInvoiceByOrder(orderId) {
  const invoice = await prisma.invoice.findUnique({
    where: { orderId },
    include: {
      Order: {
        include: {
          OrderItem: {
            select: {
              id: true, productName: true, productImage: true, brandName: true,
              quantity: true, unitPrice: true, totalPrice: true, size: true, color: true,
            },
          },
          User: { select: { id: true, firstName: true, lastName: true, email: true, address: true } },
        },
      },
    },
  })
  return invoice
}

function pdfPath(invoiceId) {
  return path.join(PDF_DIR, `${invoiceId}.pdf`)
}

async function generateInvoicePDF(invoiceId) {
  const invoice = await getInvoice(invoiceId)
  const filePath = pdfPath(invoiceId)

  if (fs.existsSync(filePath)) return filePath

  return new Promise((resolve, reject) => {
    try {
      const PDFDocument = require('pdfkit')
      const doc = new PDFDocument({ margin: 50, size: 'A4' })
      const stream = fs.createWriteStream(filePath)
      doc.pipe(stream)

      const order = invoice.Order
      const user = order.User || {}
      const items = order.OrderItem || []

      const leftMargin = 50
      const pageWidth = 495

      doc.fontSize(24).font('Helvetica-Bold').text('INVOICE', leftMargin, 50, { align: 'right' })
      doc.fontSize(8).font('Helvetica')

      doc.fontSize(10).font('Helvetica-Bold')
      doc.text('Family Spirit', leftMargin, 50)
      doc.fontSize(8).font('Helvetica')
      doc.text('123 Fashion Street', leftMargin, 65)
      doc.text('75001 Paris, France', leftMargin, 75)
      doc.text('contact@familyspirit.com', leftMargin, 85)
      doc.text('www.familyspirit.com', leftMargin, 95)

      doc.fontSize(10).font('Helvetica-Bold').text(`Invoice #${invoice.invoiceNumber}`, leftMargin + 300, 50)
      doc.fontSize(8).font('Helvetica')
      doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, leftMargin + 300, 65)
      doc.text(`Order #${order.id}`, leftMargin + 300, 75)
      doc.text(`Payment: ${order.paymentMethod || 'N/A'}`, leftMargin + 300, 85)
      doc.text(`Status: ${invoice.status.toUpperCase()}`, leftMargin + 300, 95)

      doc.moveTo(leftMargin, 115).lineTo(leftMargin + pageWidth, 115).stroke('#ccc')

      doc.fontSize(10).font('Helvetica-Bold').text('Bill To:', leftMargin, 130)
      doc.fontSize(8).font('Helvetica')
      const customerName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || 'N/A'
      doc.text(customerName, leftMargin, 145)
      doc.text(user.email || '', leftMargin, 155)
      if (order.shippingAddress) {
        doc.text(`Shipping: ${order.shippingAddress}`, leftMargin, 170)
      }

      doc.moveTo(leftMargin, 195).lineTo(leftMargin + pageWidth, 195).stroke('#ccc')

      let tableY = 210
      const colX = [leftMargin, leftMargin + 180, leftMargin + 300, leftMargin + 370, leftMargin + 430]

      doc.fontSize(8).font('Helvetica-Bold')
      doc.text('Product', colX[0], tableY)
      doc.text('Qty', colX[1], tableY, { width: 50, align: 'right' })
      doc.text('Unit Price', colX[2], tableY, { width: 70, align: 'right' })
      doc.text('Total', colX[4], tableY, { width: 60, align: 'right' })

      doc.moveTo(leftMargin, tableY + 15).lineTo(leftMargin + pageWidth, tableY + 15).stroke('#eee')
      tableY += 25

      doc.fontSize(8).font('Helvetica')
      let rowTotal = 0
      for (const item of items) {
        const name = item.productName || 'Product'
        const qty = item.quantity || 0
        const unitPrice = item.unitPrice || 0
        const rowSum = item.totalPrice || unitPrice * qty
        rowTotal += rowSum

        if (tableY > 700) {
          doc.addPage()
          tableY = 50
        }

        doc.text(name, colX[0], tableY, { width: 170 })
        doc.text(String(qty), colX[1], tableY, { width: 50, align: 'right' })
        doc.text(`$${unitPrice.toFixed(2)}`, colX[2], tableY, { width: 70, align: 'right' })
        doc.text(`$${rowSum.toFixed(2)}`, colX[4], tableY, { width: 60, align: 'right' })

        tableY += 18
      }

      doc.moveTo(leftMargin, tableY + 8).lineTo(leftMargin + pageWidth, tableY + 8).stroke('#ccc')
      tableY += 20

      const summaryX = leftMargin + 300
      const summaryColon = leftMargin + 430
      const labelStyle = { width: 130, align: 'right' }

      doc.fontSize(9).font('Helvetica')
      doc.text('Subtotal:', summaryX, tableY, labelStyle)
      doc.text(`$${invoice.subtotal.toFixed(2)}`, summaryColon, tableY, { width: 60, align: 'right' })
      tableY += 16

      if (invoice.discount > 0) {
        doc.text('Discount:', summaryX, tableY, labelStyle)
        doc.text(`-$${invoice.discount.toFixed(2)}`, summaryColon, tableY, { width: 60, align: 'right' })
        tableY += 16
      }

      doc.text('Shipping:', summaryX, tableY, labelStyle)
      doc.text(invoice.shipping === 0 ? 'Free' : `$${invoice.shipping.toFixed(2)}`, summaryColon, tableY, { width: 60, align: 'right' })
      tableY += 16

      doc.text('Tax:', summaryX, tableY, labelStyle)
      doc.text(`$${invoice.tax.toFixed(2)}`, summaryColon, tableY, { width: 60, align: 'right' })
      tableY += 20

      doc.moveTo(summaryX, tableY - 4).lineTo(leftMargin + pageWidth, tableY - 4).stroke('#ccc')

      doc.fontSize(12).font('Helvetica-Bold')
      doc.text('Total:', summaryX, tableY, labelStyle)
      doc.text(`$${invoice.total.toFixed(2)}`, summaryColon, tableY, { width: 60, align: 'right' })

      tableY += 40
      if (tableY < 600) tableY = 700

      doc.moveTo(leftMargin, tableY).lineTo(leftMargin + pageWidth, tableY).stroke('#ccc')
      tableY += 15

      doc.fontSize(8).font('Helvetica').fillColor('#888')
      doc.text('Thank you for shopping with Family Spirit!', leftMargin, tableY, { align: 'center' })
      doc.text('Family Spirit - 123 Fashion Street, 75001 Paris, France', leftMargin, tableY + 12, { align: 'center' })
      doc.text('www.familyspirit.com', leftMargin, tableY + 22, { align: 'center' })
      doc.fillColor('#000')

      doc.end()
      stream.on('finish', () => resolve(filePath))
      stream.on('error', reject)
    } catch (err) {
      reject(err)
    }
  })
}

async function regenerateInvoice(invoiceId) {
  const filePath = pdfPath(invoiceId)
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath)
  }
  return generateInvoicePDF(invoiceId)
}

async function getInvoices({ page = 1, limit = 20, search, status, from, to } = {}) {
  page = Math.max(1, parseInt(page) || 1)
  limit = Math.min(100, Math.max(1, parseInt(limit) || 20))
  const skip = (page - 1) * limit

  const where = {}
  if (status) where.status = status
  if (from || to) {
    where.createdAt = {}
    if (from) where.createdAt.gte = new Date(from)
    if (to) where.createdAt.lte = new Date(to)
  }

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        Order: {
          select: {
            id: true, total: true, status: true, createdAt: true,
            User: { select: { id: true, email: true, firstName: true, lastName: true } },
          },
        },
      },
    }),
    prisma.invoice.count({ where }),
  ])

  return {
    invoices,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }
}

module.exports = { createInvoice, getInvoice, getInvoiceByOrder, generateInvoicePDF, regenerateInvoice, getInvoices }
