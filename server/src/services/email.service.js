const nodemailer = require('nodemailer')
const { createLogger } = require('../utils/logger')

let transporter = null
let logger = createLogger(null)

function getTransporter() {
  if (transporter) return transporter

  const host = process.env.SMTP_HOST
  const port = parseInt(process.env.SMTP_PORT || '587', 10)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass) {
    logger.warn('SMTP not configured — emails will be logged to console only')
    return null
  }

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })

  return transporter
}

const FROM_ADDRESS = process.env.SMTP_FROM || 'noreply@familyspirit.com'

async function sendEmail({ to, subject, html }) {
  const transport = getTransporter()
  if (!transport) {
    logger.info(`[EMAIL MOCK] To: ${to}, Subject: "${subject}"`)
    return { mocked: true }
  }

  try {
    const info = await transport.sendMail({ from: FROM_ADDRESS, to, subject, html })
    logger.info(`Email sent to ${to}: ${info.messageId}`)
    return info
  } catch (err) {
    logger.error(`Failed to send email to ${to}: ${err.message}`)
    throw err
  }
}

module.exports = { sendEmail }
