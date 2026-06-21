const fs = require('fs');
const mysql = require('mysql2/promise');

const env = fs.readFileSync('.env', 'utf8');
const m = env.match(/^DATABASE_URL="(.+)"$/m);
if (!m) { console.error('DATABASE_URL not found'); process.exit(1); }

const url = new URL(m[1].replace('mysql://', 'mysql2://'));
const config = {
  host: url.hostname,
  port: url.port,
  user: url.username,
  password: url.password,
  ssl: { rejectUnauthorized: false },
};

(async () => {
  const conn = await mysql.createConnection(config);
  const [rows] = await conn.query("SHOW DATABASES LIKE 'family_spirit_test'");
  if (rows.length > 0) {
    console.log('Database family_spirit_test already exists.');
  } else {
    await conn.query("CREATE DATABASE `family_spirit_test` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    console.log('Created database family_spirit_test');
  }
  await conn.end();
})().catch(e => { console.error('Error:', e.message); process.exit(1); });
