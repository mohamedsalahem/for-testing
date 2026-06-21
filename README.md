# family-spirit

## Daily Progress — 14 Jun 2026

### What was implemented

- **API-driven homepage:** Rewrote `HomePage.jsx` to fetch all data from the backend (`/api/home/carousels`, `/api/home/brands`) with proper loading and error states. Removed all hardcoded fallback data.
- **Carousel interactivity:** Created `useCarousel` hook — scroll-based prev/next navigation wired to all carousel sections (influencers, trends, products, brands, clothes).
- **Lazy image loading:** Created `LazyImage` component using `IntersectionObserver` (200px margin) for all product, trend, and influencer images.
- **Global state management:** Created `AppContext.jsx` with `useReducer` handling cart (add/remove/update quantity), wishlist (toggle), and user (set/logout). React Context only, no Redux.
- **Product system foundation:** Created `ProductCard` and `ProductGrid` reusable components. Added `ProductsPage` at `/products` route.
- **Product API:** Added `GET /api/products` with query filters (`gender`, `category`, `brand`, `search`) and `GET /api/products/:id` with 404 handling — 24 hardcoded products.
- **Cookie consent fix:** Buttons now persist to `localStorage` (key: `spartoo_cookie_consent`) and hide the panel immediately. Panel only shows on first visit.
- **Developer docs:** Created `AGENTS.md` with project structure, commands, conventions, and entrypoints.

### Bug fixes

- Cookie consent panel now correctly persists user choice and does not reappear after refresh.
- HomePage no longer renders invisible hardcoded data — all sections are API-driven.
- Carousel navigation arrows had no click handlers — now connected to scroll behavior.

### Tech Stack (unchanged)

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, react-router-dom 7 |
| Backend | Node.js, Express 5 |
| Data | In-memory hardcoded arrays (no database yet) |
| ORM | Not detected |
| Database | Not detected |

## Daily Progress — 15 Jun 2026

### Architecture Migration (Prisma + PostgreSQL)

- **Major architecture change:** Backend migrated from in-memory/hardcoded data arrays to PostgreSQL database managed by Prisma ORM.
- **Database:** PostgreSQL hosted on Aiven Cloud (`family-spirit-family-spirit.g.aivencloud.com:23942`).
- **Prisma ORM:** Prisma v7.8.0 with `prisma-client-js` generator and `@prisma/adapter-pg` driver.
- **11 database models created:** Product, Banner, Influencer, Trend, HomeBrand, Category, Brand, Cart, CartItem, User, Order, WishlistItem — with proper foreign key relations.
- **Endpoints migrated to Prisma (6 handlers, all verified):**
  - `GET /api/home/carousels` — queries Influencer, Trend, Product tables
  - `GET /api/home/banners` — queries Banner table (ordered by sortOrder)
  - `GET /api/home/brands` — queries HomeBrand table (split by groupName)
  - `GET /api/home/trends` — queries Trend table
  - `GET /api/products` — queries Product table with dynamic where clause (gender, category, brand, search)
  - `GET /api/products/:id` — findUnique with 404 handling
- **Seed completed:** 75 records inserted (24 products, 5 banners, 8 influencers, 10 trends, 28 home brands).
- **In-memory data removed:** All 7 hardcoded arrays (~95 records) deleted from route files. No mock storage remains.
- **New project structure:** `prisma/schema.prisma`, `prisma/seed.js`, `prisma/migrations/`, `prisma.config.ts`, `src/db/prisma.js`, `.env`, `.env.example`.
- **Architecture status:** Backend is now fully database-driven.

### Phase 1.5 Implementation

- **GET /api/categories:** Created `routes/categories.js` — queries Prisma Category model, returns nested parent/children tree (3 root categories: Women, Men, Children, each with Shoes + Clothing subcategories).
- **GET /api/health:** Added health check endpoint verifying PostgreSQL connectivity via Prisma (`$queryRaw`). Returns `{ status, database, timestamp }`.
- **Category + Brand seeding:** Updated `prisma/seed.js` — seeds 9 categories (hierarchical) and 10 brands (Nike, Adidas, Puma, Zara, H&M, Gucci, Louis Vuitton, Converse, Vans, Birkenstock) with proper parentId lookups.
- **AGENTS.md updated:** Removed "no database" statement, added Prisma commands (generate, migrate dev/deploy, seed, studio), documented PostgreSQL/Prisma requirement.
- **DATABASE_URL SSL fix:** Removed `?sslmode=require` from `.env` and `.env.example` — SSL is configured via PrismaPg adapter (`rejectUnauthorized: false`), and the query param conflicted causing ECONNREFUSED.
- **ProductCard brand fix:** Changed `product.brand` to `product.brandName` in `client/src/components/ProductCard.jsx` to match backend response shape.

### Bug fixes

- Fixed DATABASE_URL `?sslmode=require` causing `SELF_SIGNED_CERT_IN_CHAIN` rejection with Aiven PostgreSQL self-signed certificate. Removed query param — SSL config is fully handled in `src/db/prisma.js`.
- Fixed ProductCard rendering blank brand names — `product.brand` was undefined (backend returns `brandName`).

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, react-router-dom 7 |
| Backend | Node.js, Express 5 |
| Data | PostgreSQL (Aiven Cloud) |
| ORM | Prisma 7.8.0 |
| Database | PostgreSQL 16 |

### Current Project State

- **Current Phase:** Phase 1.5 — Prisma Completion (categories API + health endpoint)
- **API endpoints implemented:** 9 total
  - `GET /api/health`
  - `GET /api/categories` (returns nested tree)
  - `GET /api/home/carousels`
  - `GET /api/home/banners`
  - `GET /api/home/brands`
  - `GET /api/home/trends`
  - `GET /api/products` (with gender, category, brand, search filters)
  - `GET /api/products/:id` (with 404 handling)
- **Database tables seeded:** Product (24), Banner (5), Influencer (8), Trend (10), HomeBrand (28), Category (9), Brand (10)
- **Tables with missing data:** Cart, CartItem, User, Order, WishlistItem — models exist but no seed data or API endpoints yet
- **API routes not yet implemented:** Brands, Cart, Checkout, Auth, Orders, Wishlist, Trends detail, Categories/:slug

### Remaining Phases

| Phase | Status | Main Tasks |
|-------|--------|------------|
| Phase 2 — Category Pages + Filters | Not started | SortBar, FilterGroup, ActiveFilters, CategorySidebar, Pagination, enhance products filters, GET /api/categories/:slug, React Router category routes |
| Phase 3 — Product Detail + Brands | Not started | ProductDetailPage, ImageGallery, SizeSelector, ColorSelector, AddToCartButton, BrandPage, GET /api/brands, GET /api/brands/:slug |
| Phase 4 — Cart + Checkout | Not started | Cart backend routes, CartPage, CheckoutPage, QuantitySelector, CartSummary, Order endpoints |
| Phase 5 — Auth + Account + Wishlist | Not started | Auth backend routes, LoginForm, RegisterForm, AccountPage, WishlistPage |
| Phase 6 — Residual + Polish | Not started | SearchResultsPage, TrendsPage, TrendCard, static pages, loading/error/empty states, 404 page, responsive CSS |

## Daily Progress — 21 Jun 2026

### Phase 2: Backend Feature Completeness

**Goal:** Bridge the gap between the authentication-only backend and a full-featured e-commerce API.

**New files created:**
- `server/src/services/notification.service.js` — transactional order confirmation notifications
- `server/src/services/dashboard.service.js` — admin stats, revenue, top products, user growth
- `server/src/controllers/admin/dashboard.admin.controller.js` — dashboard endpoints
- `server/jest.config.js` — Jest configuration
- `server/__tests__/auth.test.js`, `cart.test.js`, `checkout.test.js`, `orders.test.js`, `admin.test.js` — 59 integration tests
- `server/__tests__/loadTestEnv.js` — auto-derives test DATABASE_URL from production `.env`
- `server/__tests__/helpers.js` — test factories (createUser, createProduct, cleanDb, etc.)

**Modified files (Phase 2 features):**

| File | Changes |
|---|---|
| `src/routes/admin.js` | Added dashboard routes |
| `src/services/checkout.service.js` | Full checkout flow: validation, inventory deduction, cart clearing, idempotency keys, notifications |
| `src/services/cart.service.js` | `mergeGuestCart` on registration, guest cart via `x-guest-id` |
| `src/services/orders.service.js` | Order history + `getAllOrders` for admin |
| `src/services/products.service.js` | Product filtering, search, pagination, visibility |
| `src/services/wishlist.service.js` | Wishlist CRUD |
| `src/services/auth.service.js` | Profile endpoint, guest cart merge during registration |
| `src/controllers/checkout.controller.js` | Error handling with `STOCK_CONFLICT`/`DUPLICATE_ORDER` codes |
| `src/controllers/auth.controller.js` | Merge guest cart on register, profile endpoint |
| `src/controllers/wishlist.controller.js` | Wishlist controller |
| `src/controllers/products.controller.js` | Search + filter support |
| `src/controllers/orders.controller.js` | Order history |
| `src/controllers/admin/orders.admin.controller.js` | Pagination support |
| `src/middleware/auth.js` | Optional auth for product routes, guest cart extraction |
| `src/routes/products.js` | Search route |
| `src/routes/auth.js` | Profile route |
| `prisma/schema.prisma` | Added `Notification`, `IdempotencyRecord` models; `stock` on Product; `guestId` on Cart; indexes |
| `prisma/seed.js` | Adapted to new schema |

### Production Hardening Pass

**Goal:** Crash safety, DB security, data integrity, performance, test coverage.

**Critical issues fixed:**

| Issue | File | Description |
|---|---|---|
| **No process crash handlers** | `src/app.js` | Added `unhandledRejection` (logs only) + `uncaughtException` (logs + exits) |
| **No graceful shutdown** | `src/app.js` | SIGINT/SIGTERM → `server.close` → `prisma.$disconnect()` → exit; 10s forced timeout |
| **SSL parameter mismatch** | `src/db/prisma.js` | URL has `ssl-mode` (hyphen), old code checked `sslmode` (no hyphen). Connection was unencrypted. Now checks `ssl-mode` first, `sslmode` fallback |
| **No request body limit** | `src/app.js` | Added `express.json({ limit: '1mb' })` |
| **`IdempotencyRecord.response` column too small** | `prisma/schema.prisma` | Changed `String?` → `String? @db.Text` (VARCHAR(191) couldn't hold full order JSON) |

**High priority issues fixed:**

| Issue | File | Description |
|---|---|---|
| **Notification inside transaction** | `src/services/notification.service.js`, `src/services/checkout.service.js` | New `sendOrderConfirmationWithTx(tx, ...)` — notification now uses transactional client, no orphan risk |
| **`mergeGuestCart` not atomic** | `src/services/cart.service.js` | Wrapped in `prisma.$transaction` — crash mid-merge no longer duplicates/loses items |
| **`getAllOrders` unpaginated** | `src/services/orders.service.js` | Added `{ page, limit }` with safe defaults (page=1, limit=50, max=200) |
| **Admin controller missing params** | `src/controllers/admin/orders.admin.controller.js` | Passes `req.query` to `getAllOrders` |
| **No indexes on Order** | `prisma/schema.prisma` | Added `@@index([status])` and `@@index([createdAt])` |
| **Seed adapter broken** | `prisma/seed.js` | Passed raw URL string where config object expected |
| **Seed products had stock=0** | `prisma/seed.js` | Added `stock: 50` via spread |

**Medium priority issues fixed:**

| Issue | File | Description |
|---|---|---|
| **Image URL validator false positives** | `src/middleware/validateImageUrl.js` | `includes('image')` → explicit regex patterns (`/^image$/i`, `/^imageUrl$/i`, etc.) |
| **`.env.test` not in `.gitignore`** | `.gitignore` | Added entry |
| **`loadTestEnv.js` uses `npx` (disabled on this system)** | `__tests__/loadTestEnv.js` | Changed to `node node_modules/prisma/build/index.js` |
| **`loadTestEnv.js` used invalid `--skip-generate` flag** | `__tests__/loadTestEnv.js` | Removed invalid flag for `db push` |
| **Test DB cleanup ordering** | `__tests__/helpers.js` | Wrapped `cleanDb` in `SET FOREIGN_KEY_CHECKS = 0/1` to prevent state pollution |

**Tests created/modified:**

| File | Tests | Key additions |
|---|---|---|
| `__tests__/auth.test.js` | 11 | Register, login, profile |
| `__tests__/cart.test.js` | 15 | Cart CRUD, guest cart, merge transaction safety |
| `__tests__/checkout.test.js` | 14 | Checkout flow, concurrent race condition, transaction rollback, guest merge |
| `__tests__/orders.test.js` | 8 | Order history, pagination |
| `__tests__/admin.test.js` | 14 | Admin CRUD, dashboard stats, access control |

**Current test status:** auth(11) + cart(15) + checkout(14) + orders(8) + admin(14) = ~62 tests total.

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, react-router-dom 7 |
| Backend | Node.js, Express 5 |
| Database | MySQL (Aiven Cloud via Prisma 7.8.0 / @prisma/adapter-mariadb) |
| ORM | Prisma 7.8.0 |
| Testing | Jest 30, Supertest 7 |
| Auth | JWT (jsonwebtoken + bcrypt) |

### Remaining Gaps (Out of Scope / Not Blocking)

1. No refresh token mechanism — JWT valid for 7 days, logout is a no-op
2. No structured logging — still uses `console.log`/`console.error`
3. Prisma connection pool untuned — default pool = 10
4. No notification table cleanup — records grow unboundedly
5. No payment integration (by design)
6. No password reset (by design)