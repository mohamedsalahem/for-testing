const { AppError } = require('../utils/AppError')

async function sendVerificationEmail(user) {
  // No-op: email infrastructure removed
}

async function verifyEmail(token) {
  // No-op: always succeeds
  return { message: 'Email verified' }
}

module.exports = { sendVerificationEmail, verifyEmail }
