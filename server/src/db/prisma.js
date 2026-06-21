const { PrismaClient } = require('@prisma/client')
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required')
}

const url = new URL(connectionString)

const sslMode = url.searchParams.get('ssl-mode') || url.searchParams.get('sslmode')
const sslConfig = sslMode === 'require'
  ? {}
  : sslMode === 'disabled'
    ? false
    : { rejectUnauthorized: false }

const config = {
  host: url.hostname,
  port: Number(url.port) || 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ''),
  ssl: sslConfig,
  connectTimeout: 5000,
}

const adapter = new PrismaMariaDb(config, {})

const prisma = new PrismaClient({ adapter })

module.exports = prisma
