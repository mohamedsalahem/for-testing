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

## Daily Progress — 23 Jun 2026

### `useProductFilters` — The Big Extraction

**Before:** Every listing page (Women, Men, Category, NewArrivals, Clearance, Exclusives, Sneakers, Sport, Luxury, Bags, Beauty, EcoFriendly) had **identical boilerplate** — 50 lines each of `useState`, `useEffect` for fetching, `useEffect` for URL sync, `handleFilterRemove`, `handleFilterChange`, inline pagination and sort handlers. That was 12 × 50 = 600 lines doing the exact same thing in slightly different orders.

**After:** Those 600 lines collapsed into a single `useProductFilters` hook at `client/src/hooks/useProductFilters.js`. A page went from 70+ lines of state + effects + handlers down to:
```
const { loading, error, activeFilters, ... } = useProductFilters({ gender: 'men' })
```
Every page now differs only by its `defaults` argument (gender, sort, onSale, category) and its JSX title text. The filter lifecycle — URL→state initialization, state→API fetch, state→URL sync, filter remove (resets page to 1), filter change (resets page to 1), page change (doesn't reset) — is defined exactly once.

### SortBar — The Label Was Always Wrong

**Before:** The sort dropdown stored display-level keys (`'ASC'`, `'DESC'`, `'NEW_PRODUCTS'`, `'discount'`) and had a `SORT_VALUE_MAP` to translate them to API values (`'price_asc'`, `'price_desc'`, `'newest'`, `'discount_desc'`). But `currentSort` (passed from the page's `activeFilters.sort`) already held the **mapped** API value, not the display key. So `SORT_OPTIONS.find(o => o.value === 'discount_desc')` returned `undefined` — the label always fell back to "Filter by relevance" no matter what sort was active. Discount sort was especially broken because `'discount'` mapped to `''` in the original code, sending empty sort strings to the API and resetting sort order entirely.

**After:** The option values now ARE the API values (`'price_asc'`, `'price_desc'`, `'newest'`, `'discountDesc'`, `'pertinence'`). `SORT_VALUE_MAP` is identity (no translation). `currentSort` matches the option values directly, so the label always shows the correct option. No empty string is ever emitted — every sort choice sends a meaningful value. The backend was updated to handle `'discountDesc'` (the new key) while keeping `'discount_desc'` as a backward-compatible fallthrough.

### `AdvancedFilters.jsx` — Price Inputs Were Dead

**Before:** The price slider UI existed in `AdvancedFilters.jsx` — two number inputs labeled "Min $" and "Max $" with a decorative jQuery-UI-style slider div — but they used **local** `useState` (`priceMin`, `priceMax`) and only fired `onFilterChange` on `onBlur`. The inputs displayed whatever was in local state, not the parent's `activeFilters`. They were disconnected from the actual filter pipeline. Typing a price did nothing until you tabbed away, and even then the value might not sync correctly. Additionally, the component was never rendered anywhere — `AdvancedFilters.jsx` was imported but never instantiated in any page's JSX.

**After:** Local state was removed entirely. The inputs now read `activeFilters.minPrice ?? ''` and `activeFilters.maxPrice ?? ''` directly, and fire `onFilterChange` on every keystroke via `onChange`. Typing a price immediately updates the parent's filter state, which triggers the URL sync and a new API fetch. The component was also wrapped in `#advanced_menu` and rendered in the `#gauche` sidebar of every listing page.

### `HomePage.jsx` — Misleading Titles and Empty Carousels

**Before:** The two product carousels were titled "Last viewed items - Shoes" and "Last viewed items - Clothes" — but they actually showed the latest 10 products from the database, not user-specific recently viewed items. The title was a placeholder for a feature that doesn't exist yet. Additionally, all 6 carousel sections (influencers, trends, products, brands, brands2, clothes) rendered unconditionally — if an API returned an empty array, the section would still render with its title, carousel wrapper, and orphaned scroll arrows.

**After:** The titles were changed from "Last viewed items" to "New Products" to accurately describe what's shown (latest products by `createdAt`). Every carousel section is now wrapped in `{array.length > 0 && (...)}`, so empty data suppresses the entire section — title, wrapper, and arrows all disappear. Also fixed: `<a>` tags to React Router `<Link>`, `window.location.href` to `navigate()`, and added `onError` fallback to hero banner images.

### `products.service.js` — 6 New Filters on the Backend

**Before:** The committed version's `buildWhereClause` only handled `gender`, `search`, `category`, `brand`, `minPrice`, `maxPrice`, `isNew`, and `isEco`. The `buildOrderBy` had no discount sort case. The `getProducts` function had no budget translation logic.

**After:** 6 new filter mappings were added: `size` → `where.size { contains }`, `color` → `where.color { contains, insensitive }`, `onSale` → `where.compareAtPrice { not: null }`, `collection` → `where.Category.name { contains, insensitive }`, `trends` → `where.Category.name { contains, insensitive }`, `seller` → `where.Brand.name { contains, insensitive }`, and `ethical` → `where.isEco = true` (alias for `isEco`). The `buildOrderBy` got `case 'discount_desc'` and `case 'discountDesc'` (both returning `{ compareAtPrice: 'desc', price: 'asc' }`), and `case 'pertinence'` (explicit no-sort fallback). The `getProducts` function now translates `budget` (`'inf'` → minPrice=0/maxPrice=70, `'sup'` → minPrice=70) before building the Prisma query. All 6 filters were also duplicated into the `whereNoSearch` search code path for parity.

### CategoryPage — From Minimal to Full Spartoo Layout

**Before:** The committed CategoryPage was a skeleton — it rendered `CategoryTree` in the left gutter and had a flat `droiteContainer` with `AdvancedFilters` above the product list. No `HorizontalFilters`, no pagination wrapper, no rating form, no recently-viewed section, no `#sban` banner, no `#brandHistory`. The URL param `subcategory` had a hardcoded mapping (`'shoes' → 'shoes'`, `'clothing' → 'clothes'`) instead of passing it through.

**After:** CategoryPage was rebuilt to match the full WomenPage layout structure — `#sban` banner, `#gauche` with `CategoryTree` + `AdvancedFilters` + `#brandHistory`, `#droite` with `HorizontalFilters` + product grid + `#adv_pagination` + rating form + recently-viewed section. The `subcategory` is now passed through directly (no hardcoded mapping). Gender defaults to `'children'` when the URL param is empty. All state/fetching/handler logic was replaced by `useProductFilters` plus a focused `useEffect` that re-syncs `gender` and `category` when route params change.

### All 10 Other Listing Pages — Standardized

**Before:** Each of the remaining listing pages (NewArrivals, Clearance, Exclusives, Sneakers, Sport, Luxury, Bags, Beauty, EcoFriendly) had a slightly different implementation — some had inline `onSortChange` lambdas, some used different default sort values, some were missing `HorizontalFilters` or `AdvancedFilters` in the sidebar, some had minimal `#gauche`/`#droite` structure. They were individually written artifacts of different sessions.

**After:** All 10 pages now follow the identical WomenPage layout pattern (same DOM nesting, same component positions in `#gauche` and `#droite`, same pagination/rating/recently-viewed sections). Each passes different defaults to `useProductFilters`: NewArrivals → `{ sort: 'newest' }`, Clearance → `{ onSale: 'true', sort: 'discountDesc' }`, Exclusives → `{ category: 'exclusives' }`, Sneakers → `{ category: 'sneakers' }`, Sport → `{ category: 'sport' }`, Luxury → `{ category: 'luxury' }`, Bags → `{ category: 'bags' }`, Beauty → `{ category: 'beauty' }`, EcoFriendly → `{ ethical: 'true' }`.

### Full System Audit

A complete read-only production audit was performed across frontend (40 pages, 14 components), backend (75 endpoints, 26 Prisma models, 28 Zod schemas), and the Spartoo reference UI system. 8-section report written to `docs/23-6-audit.md` (35688 bytes, 510 lines) covering frontend audit, backend integration, filter system deep-dive, UI consistency, missing features, broken flows, security gaps, risk analysis per subsystem (11 backend risks, 12 frontend risks), and a combined risk matrix with P0–P4 remediation priority table. Score: **62/100 — HIGH RISK**.

### Net Effect

- **12 pages** that previously had ~50 lines of duplicated filter logic each now share ~80 lines of hook code
- **Every listing page** now renders the complete Spartoo layout (banner → sort bar → active filters → category tree → advanced filters → horizontal filters → product grid → pagination → rating form → recently viewed → bottom links)
- **The sort dropdown** actually shows the correct label for every option
- **The price slider** actually triggers API calls
- **The homepage** doesn't render empty carousel shells
- **The backend** accepts and uses 6 additional filter parameters
- **WomenPage and MenPage** are identical except for `gender: 'women'`/`gender: 'men'` and the H1 text