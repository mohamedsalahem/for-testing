const REQUEST_ID_LENGTH = 8

function createLogger(req) {
  const requestId = req && req.id ? req.id.slice(0, REQUEST_ID_LENGTH) : '-'
  const method = req && req.method ? req.method : '-'
  const path = req && req.originalUrl ? req.originalUrl : '-'

  function format(level, message) {
    const ts = new Date().toISOString()
    return `[${ts}] [${level}] [${requestId}] [${method}] [${path}] ${message}`
  }

  return {
    info: (msg, ...args) => console.log(format('INFO', msg), ...args),
    warn: (msg, ...args) => console.warn(format('WARN', msg), ...args),
    error: (msg, ...args) => console.error(format('ERROR', msg), ...args),
    debug: (msg, ...args) => console.debug(format('DEBUG', msg), ...args),
  }
}

function createModuleLogger(moduleName) {
  function format(level, message) {
    const ts = new Date().toISOString()
    return `[${ts}] [${level}] [-] [${moduleName}] ${message}`
  }

  return {
    info: (msg, ...args) => console.log(format('INFO', msg), ...args),
    warn: (msg, ...args) => console.warn(format('WARN', msg), ...args),
    error: (msg, ...args) => console.error(format('ERROR', msg), ...args),
    debug: (msg, ...args) => console.debug(format('DEBUG', msg), ...args),
  }
}

const nullLogger = {
  info: () => {},
  warn: () => {},
  error: () => {},
  debug: () => {},
}

module.exports = { createLogger, createModuleLogger, nullLogger }
