const { createModuleLogger } = require('../utils/logger')

const log = createModuleLogger('contact')

async function submitContact({ name, email, subject, message }) {
  // Store contact submission in a log or send to admin
  log.info(`Contact form submission from ${name} (${email}): ${subject}`)
  log.info(`Message: ${message}`)

  // In production, this would store in DB or send notification
  return { message: 'Thank you for your message. We will get back to you as soon as possible.' }
}

module.exports = { submitContact }
