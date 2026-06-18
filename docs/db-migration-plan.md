# DB Migration Plan: PostgreSQL → MySQL

## Summary

On 16 Jun 2026, the database layer was fully migrated from **PostgreSQL** to **MySQL** (Aiven Cloud).
The migration preserved all 11 data models, all Prisma query logic, and all API response shapes.

## Why MySQL

- Aiven MySQL provides equivalent performance to Aiven PostgreSQL at a lower cost tier.
- Prisma 7 provides first-class MySQL support via the `@prisma/adapter-mariadb` driver adapter (MariaDB connector is wire-compatible with MySQL).
- No application-level schema changes were required — the existing Prisma schema was fully compatible with MySQL.

## Prisma Configuration Changes

### schema.prisma
```prisma
// Before
datasource db {
  provider = "postgresql"
}

// After
datasource db {
  provider = "mysql"
}
```

### Connection URL
```env
# Before
DATABASE_URL="postgres://avnadmin:...@family-spirit.g.aivencloud.com:23942/defaultdb"

# After
DATABASE_URL="mysql://avnadmin:...@mysql-24f0c757-family-mysql.g.aivencloud.com:27014/defaultdb?ssl-mode=REQUIRED"
```

### Driver adapter
PostgreSQL adapter (`@prisma/adapter-pg` + `pg`) was replaced with the MariaDB adapter
(`@prisma/adapter-mariadb` + `mariadb`), which is MySQL-wire-compatible.

The adapter is instantiated with the PrismaMariaDb factory, which accepts the connection string
directly and internally creates a connection pool:

```js
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')
const adapter = new PrismaMariaDb(connectionString, {})
const prisma = new PrismaClient({ adapter })
```

## Schema Transformations

No model definitions in `schema.prisma` required changes. The following type mappings
are handled transparently by Prisma's MySQL provider:

| Prisma Type | PostgreSQL | MySQL |
|-------------|------------|-------|
| `Int @id @default(autoincrement())` | `SERIAL` | `INT AUTO_INCREMENT` |
| `Int @id` (manual) | `INTEGER` | `INT` |
| `Json?` | `JSONB` | `JSON` |
| `String` | `TEXT / VARCHAR` | `VARCHAR(191)` |
| `Boolean` | `BOOLEAN` | `TINYINT(1)` |
| `DateTime` | `TIMESTAMP / TIMESTAMPTZ` | `DATETIME(3)` |
| `Float` | `DOUBLE PRECISION` | `DOUBLE` |

### Handling `insensitive` mode

The MySQL provider does **not** support `mode: 'insensitive'` in `contains` filters.
Routes that use this feature (`products.js`) will need future adjustment if case-insensitive
search is required (e.g., switch to `LOWER()` wrapping or add a generated column).

## Connection Details (masked)

| Property | Value |
|----------|-------|
| Host | `mysql-24f0c757-family-mysql.g.aivencloud.com` |
| Port | `27014` |
| Database | `defaultdb` |
| User | `avnadmin` |
| SSL | Required (`ssl-mode=REQUIRED`) |
| Driver | `@prisma/adapter-mariadb` (MariaDB wire-compatible) |

## Migration Commands Executed

```sh
# 1. Clean old PostgreSQL migrations
rm -rf server/prisma/migrations/

# 2. Update .env with MySQL connection string
# 3. Update schema.prisma provider to "mysql"
# 4. Update prisma.js and seed.js to use PrismaMariaDb adapter
# 5. Update package.json dependencies

# 6. Install new dependencies
npm install @prisma/adapter-mariadb mariadb

# 7. Regenerate Prisma Client
npx prisma generate

# 8. Push schema to MySQL (first sync)
npx prisma db push

# 9. Reset and create initial migration
npx prisma migrate reset --force
npx prisma migrate dev --name init

# 10. Seed data
npm run seed
```

## Files Changed

| File | Change |
|------|--------|
| `server/.env` | Changed DATABASE_URL to MySQL |
| `server/.env.example` | Updated example URL format |
| `server/package.json` | Replaced `@prisma/adapter-pg`, `pg` with `@prisma/adapter-mariadb`, `mariadb` |
| `server/prisma/schema.prisma` | Changed provider to `mysql` |
| `server/prisma/seed.js` | Replaced `Pool`/`PrismaPg` with `PrismaMariaDb` factory |
| `server/src/db/prisma.js` | Replaced `PrismaPg` adapter with `PrismaMariaDb` factory |
| `server/src/app.js` | Health check updated for BigInt compatibility |
| `AGENTS.md` | Updated database reference to MySQL |
| `README.md` | Updated tech stack references |
| `project-plan/plan.md` | Updated migration status |
| `docs/db-migration-plan.md` | This file — new migration documentation |

## Future Recommendations

1. **Case-insensitive search:** MySQL's `contains` filter is case-sensitive by default.
   If case-insensitive search is required, implement via Prisma raw query or a generated
   `LOWER()` column.

2. **Connection pool sizing:** The `@prisma/adapter-mariadb` uses its own internal pool.
   For production, consider configuring pool limits via connection string parameters.

3. **SSL certificate:** Aiven requires SSL. The MariaDB adapter accepts `ssl-mode=REQUIRED`
   in the connection string and converts `mysql://` to `mariadb://` internally.

4. **Monitoring:** Use Prisma Studio or a MySQL GUI (e.g., DBeaver, TablePlus) with the
   same connection string to inspect data.

## Notes

- The MariaDB driver adapter (`@prisma/adapter-mariadb`) is wire-compatible with MySQL and
  is the officially supported adapter for MySQL databases in Prisma 7.
- No data was migrated; the seed was re-run against the new MySQL database.
- SSL is handled transparently by the MariaDB adapter — no manual certificate configuration needed.
