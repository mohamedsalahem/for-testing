const { PrismaClient } = require('@prisma/client')
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')
const fs = require('fs')

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required')
}

const url = new URL(connectionString)

const sslMode = (url.searchParams.get('ssl-mode') || url.searchParams.get('sslmode') || '').toLowerCase()

let sslConfig
if (sslMode === 'disabled') {
  sslConfig = false
} else {
  const caCertPath = process.env.DATABASE_CA_CERT
  if (caCertPath) {
    sslConfig = {
      ca: [fs.readFileSync(caCertPath)],
    }
  } else {
    sslConfig = false
  }
}

const env = process.env.NODE_ENV || 'development'
const poolSize = env === 'production' ? 10 : env === 'test' ? 5 : 5

const config = {
  host: url.hostname,
  port: Number(url.port) || 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ''),
  ssl: sslConfig,
  connectTimeout: 10000,
  connectionLimit: poolSize,
}

const adapter = new PrismaMariaDb(config, {})

const prisma = new PrismaClient({ adapter })

module.exports = prisma
