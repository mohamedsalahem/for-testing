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

## 🟢 Migration Update (15 Jun 2026)

### Prisma + PostgreSQL Migration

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

### Tech Stack (updated)

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, react-router-dom 7 |
| Backend | Node.js, Express 5 |
| Data | PostgreSQL (Aiven Cloud) |
| ORM | Prisma 7.8.0 |
| Database | PostgreSQL 16 |

## Daily Progress — 15 Jun 2026

### What was implemented

- **GET /api/categories:** Created `routes/categories.js` — queries Prisma Category model, returns nested parent/children tree (3 root categories: Women, Men, Children, each with Shoes + Clothing subcategories).
- **GET /api/health:** Added health check endpoint verifying PostgreSQL connectivity via Prisma (`$queryRaw`). Returns `{ status, database, timestamp }`.
- **Category + Brand seeding:** Updated `prisma/seed.js` — seeds 9 categories (hierarchical) and 10 brands (Nike, Adidas, Puma, Zara, H&M, Gucci, Louis Vuitton, Converse, Vans, Birkenstock) with proper parentId lookups.
- **AGENTS.md updated:** Removed "no database" statement, added Prisma commands (generate, migrate dev/deploy, seed, studio), documented PostgreSQL/Prisma requirement.
- **DATABASE_URL SSL fix:** Removed `?sslmode=require` from `.env` and `.env.example` — SSL is configured via PrismaPg adapter (`rejectUnauthorized: false`), and the query param conflicted causing ECONNREFUSED.

### Bug fixes

- Fixed DATABASE_URL `?sslmode=require` causing `SELF_SIGNED_CERT_IN_CHAIN` rejection with Aiven PostgreSQL self-signed certificate. Removed query param — SSL config is fully handled in `src/db/prisma.js`.

### Tech Stack (unchanged)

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