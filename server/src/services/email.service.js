const { createModuleLogger } = require('../utils/logger')
const log = createModuleLogger('email')

async function sendEmail({ to, subject, html } = {}) {
  log.info(`[EMAIL DISABLED] Would send to: ${to}, Subject: "${subject}"`)
  return { mocked: true }
}

module.exports = { sendEmail }
