const { execSync } = require('child_process')
const path = require('path')
const fs = require('fs')

// 1. Read production .env to derive the test DATABASE_URL
const prodEnvPath = path.resolve(__dirname, '..', '.env')
if (!fs.existsSync(prodEnvPath)) {
  console.error('\n❌ Production .env file not found at', prodEnvPath)
  console.error('   The test runner needs the production .env to derive the test database URL.\n')
  process.exit(1)
}

const prodEnv = fs.readFileSync(prodEnvPath, 'utf8')
const prodMatch = prodEnv.match(/^DATABASE_URL="([^"]+)"/m)
if (!prodMatch) {
  console.error('\n❌ DATABASE_URL not found in production .env\n')
  process.exit(1)
}

const prodUrl = prodMatch[1]
const parsedUrl = new URL(prodUrl)

// Verify the production URL does NOT point to localhost — safety guard
const hostname = parsedUrl.hostname
if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0') {
  console.error(`\n❌ Production .env DATABASE_URL points to ${hostname}.`)
  console.error('   The test runner expects a cloud database (Aiven), not a local MySQL.\n')
  process.exit(1)
}

// Replace database name with test database
parsedUrl.pathname = '/family_spirit_test'
const testDbUrl = parsedUrl.toString()

// 2. Load .env.test for test-specific overrides (JWT_SECRET, optional DATABASE_URL override)
const testEnvPath = path.resolve(__dirname, '..', '.env.test')
if (!fs.existsSync(testEnvPath)) {
  console.error('\n❌ .env.test file not found at', testEnvPath)
  console.error('   Create it from .env.example and set JWT_SECRET to a test-only value.\n')
  process.exit(1)
}

require('dotenv').config({ path: testEnvPath, override: true })

// 3. Set DATABASE_URL to the derived test URL (unless .env.test explicitly overrode it)
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = testDbUrl
} else {
  // If .env.test has a manual DATABASE_URL override, validate it's not localhost
  const manualUrl = new URL(process.env.DATABASE_URL)
  if (manualUrl.hostname === 'localhost' || manualUrl.hostname === '127.0.0.1' || manualUrl.hostname === '0.0.0.0') {
    console.error(`\n❌ .env.test DATABASE_URL points to ${manualUrl.hostname}.`)
    console.error('   The test runner requires a cloud database (Aiven). Remove DATABASE_URL from')
    console.error('   .env.test to have it auto-derived from production .env, or update it to')
    console.error('   point to your Aiven test database.\n')
    process.exit(1)
  }
}

process.env.NODE_ENV = 'test'

if (!process.env.JWT_SECRET) {
  console.error('\n❌ JWT_SECRET is not set in .env.test\n')
  process.exit(1)
}

console.log(`🔧 Using test database: ${parsedUrl.hostname}/family_spirit_test`)
console.log('🔧 Pushing schema to test database...')
try {
  const prismaCli = path.resolve(__dirname, '..', 'node_modules', 'prisma', 'build', 'index.js')
  execSync(`node "${prismaCli}" db push --accept-data-loss`, {
    cwd: path.resolve(__dirname, '..'),
    stdio: 'inherit',
    env: { ...process.env },
    timeout: 30000,
  })
  console.log('✅ Test database schema ready\n')
} catch (err) {
  console.error('\n❌ Failed to push schema to test database.')
  console.error('   Make sure the "family_spirit_test" database exists on the Aiven server.')
  console.error('   Create it with:')
  console.error(`   mysql -h ${parsedUrl.hostname} -P ${parsedUrl.port} -u ${parsedUrl.username} -p -e "CREATE DATABASE family_spirit_test;"`)
  process.exit(1)
}
