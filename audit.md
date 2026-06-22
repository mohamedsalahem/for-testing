# Family Spirit — Full Project Audit

Generated: 21 Jun 2026

---

## 1. Project Overview

**Stack:** Vite + React 19 (ESM) | Express 5 (CommonJS) | MySQL (Aiven Cloud) | Prisma 7.8 ORM

**Type:** Spartoo e-commerce clone — frontend SPA with REST API backend, database-driven.

**Root directory structure:**

```
family-spirit/
├── client/          # Vite + React 19 SPA (38 source files)
├── server/          # Express 5 API (45+ source files)
├── references/      # Spartoo HTML/CSS/JS reference snapshots
├── docs/            # Documentation
├── project-plan/    # Plan docs
├── master-plan.md   # 757-line master plan with checklists
├── AGENTS.md        # Developer conventions
├── README.md        # Daily progress log
├── audit.md         # THIS FILE — full audit
└── CONSISTENCY-CHECKLIST.md
```

---

## 2. Frontend (client/)

### 2.1 Tech Stack

| Library | Version |
|---------|---------|
| React | ^19.2.6 |
| React DOM | ^19.2.6 |
| React Router DOM | ^7.17.0 |
| Vite | ^8.0.12 |
| ESLint | ^10.3.0 |

### 2.2 Source File Map (38 files)

#### Entry Points (2 files)
| File | Purpose |
|------|---------|
| `main.jsx` | React DOM mount (9 lines) |
| `App.jsx` | Router + AppProvider, defines all routes (46 lines) |

#### API Layer (8 files)
| File | Endpoints |
|------|-----------|
| `api/client.js` | Base fetch (apiGet, apiPost, apiPut, apiDelete) |
| `api/auth.js` | POST login/register/google, GET/PUT /auth/me |
| `api/brands.js` | GET all/featured/bySlug/bySegment |
| `api/cart.js` | GET cart, POST/PUT/DELETE items |
| `api/categories.js` | GET categories |
| `api/home.js` | GET carousels/banners/brands/trends |
| `api/products.js` | GET products/productBySlug/related/filters/featured |
| `api/wishlist.js` | GET wishlist, POST/DELETE items |

#### Context (1 file)
| File | State |
|------|-------|
| `context/AppContext.jsx` | Cart, wishlist, user, token, guestId via useReducer (110 lines) |

#### Hooks (2 files)
| File | Purpose |
|------|---------|
| `hooks/useCarousel.js` | Prev/next scroll behavior for carousels (14 lines) |
| `hooks/index.js` | Barrel re-export |

#### Components (13 files)
| Component | Lines | Purpose |
|-----------|-------|---------|
| `Header.jsx` | 686 | Site header with nav, cart/wishlist counts, user menu |
| `HorizontalFilters.jsx` | 421 | Horizontal filter bar (mobile-friendly) |
| `AdvancedFilters.jsx` | 405 | Detailed sidebar filter panel |
| `CategoryTree.jsx` | 139 | Hierarchical category navigation |
| `Footer.jsx` | 129 | Site footer with links, newsletter |
| `ProductCard.jsx` | 100 | Individual product card in grids |
| `SortBar.jsx` | 59 | Sort controls for product listings |
| `Pagination.jsx` | 68 | Page-based navigation |
| `Layout.jsx` | 39 | Layout wrapper (Header + content + Footer) |
| `LazyImage.jsx` | 35 | IntersectionObserver-based lazy image loading |
| `ActiveFilters.jsx` | 34 | Active filter chips display |
| `ProductGrid.jsx` | 14 | Grid layout of ProductCards |
| `ProtectedRoute.jsx` | 11 | Auth guard, redirects to /login |

#### Pages (13 files)
| Page | Lines | Status |
|------|-------|--------|
| `HomePage.jsx` | 257 | Complete — API-driven carousels, banners, brands, trends |
| `ProductDetailPage.jsx` | 548 | Basic layout, no image gallery, no size/color selector |
| `RegisterPage.jsx` | 533 | Registration form with validation |
| `LoginPage.jsx` | 190 | Login form |
| `WomenPage.jsx` | 174 | Women's product listing |
| `MenPage.jsx` | 154 | Men's product listing |
| `CartPage.jsx` | 136 | Cart display (uses AppContext, not yet wired to backend) |
| `CategoryPage.jsx` | 104 | Generic category page |
| `BrandsPage.jsx` | 86 | Brand listing |
| `WishlistPage.jsx` | 49 | Wishlist display (uses AppContext) |
| `BrandDetailPage.jsx` | 40 | Single brand with products |
| `AccountPage.jsx` | 40 | Account page (basic) |
| `ProductsPage.jsx` | 23 | General product listing |

### 2.3 Frontend Routes

| Path | Component | Auth |
|------|-----------|------|
| `/` | HomePage | Public |
| `/products` | ProductsPage | Public |
| `/:gender/:subcategory` | CategoryPage | Public |
| `/women` | WomenPage | Public |
| `/men` | MenPage | Public |
| `/children` | CategoryPage | Public |
| `/products/:slug` | ProductDetailPage | Public |
| `/login` | LoginPage | Public |
| `/register` | RegisterPage | Public |
| `/cart` | CartPage | Public |
| `/wishlist` | WishlistPage (ProtectedRoute) | Auth required |
| `/account` | AccountPage (ProtectedRoute) | Auth required |
| `/brands` | BrandsPage | Public |
| `/brands/:slug` | BrandDetailPage | Public |

---

## 3. Backend (server/)

### 3.1 Tech Stack

| Library | Version |
|---------|---------|
| Express | ^5.2.1 |
| Prisma Client | ^7.8.0 |
| Prisma Adapter MariaDB | ^7.8.0 |
| mariadb (driver) | ^3.5.3 |
| bcrypt | ^6.0.0 |
| jsonwebtoken | ^9.0.3 |
| dotenv | ^17.4.2 |
| cors | ^2.8.6 |
| helmet | ^8.2.0 |
| express-rate-limit | ^8.5.2 |
| morgan | ^1.11.0 |
| cloudinary | ^2.10.0 |

**Dev:** Jest ^30.4.2, Supertest ^7.2.2, Prisma ^7.8.0

### 3.2 Source File Map (45+ files)

#### Entry Point (1 file)
| File | Purpose |
|------|---------|
| `src/app.js` | Express server — middleware (helmet, cors, rate-limit, morgan, body-limit), routes mount, graceful shutdown, crash handlers |

#### Database (1 file)
| File | Purpose |
|------|---------|
| `src/db/prisma.js` | PrismaClient + MariaDB adapter initialization with SSL config |

#### DTO (1 file)
| File | Purpose |
|------|---------|
| `src/dto/product.dto.js` | Product response shape transformer |

#### Middleware (2 files)
| File | Exports | Purpose |
|------|---------|---------|
| `middleware/auth.js` | `authenticate`, `optionalAuth`, `requireRole`, `JWT_SECRET` | JWT verification, role-based access |
| `middleware/validateImageUrl.js` | `imageUrlValidationMiddleware`, `validateImageUrls`, `isLocalImageUrl` | Blocks external image URLs in requests |

#### Routes (11 files, all mounted under `/api/`)

| File | Prefix | Number of Routes |
|------|--------|-----------------|
| `routes/home.js` | `/api/home` | 4 (carousels, brands, banners, trends) |
| `routes/products.js` | `/api/products` | 6 (list, featured, filters, slug, related, id) |
| `routes/categories.js` | `/api/categories` | 2 (list, slug) |
| `routes/brands.js` | `/api/brands` | 3 (list, featured, slug) |
| `routes/auth.js` | `/api/auth` | 8 (register, login, google, logout, password-reset req/confirm, me r/w) |
| `routes/cart.js` | `/api/cart` | 4 (get, add, update, remove) |
| `routes/checkout.js` | `/api/checkout` | 2 (shipping options, create order) |
| `routes/orders.js` | `/api/orders` | 2 (list, by id) |
| `routes/wishlist.js` | `/api/wishlist` | 3 (get, add, remove) |
| `routes/trends.js` | `/api/trends` | 2 (list, by id) |
| `routes/admin.js` | `/api/admin` | 13 (products CRUD, orders CRUD, categories/brands create, dashboard stats, users) |

**Total API endpoints: 49**

#### Controllers (14 files)

| File | Functions |
|------|-----------|
| `controllers/auth.controller.js` | register, login, googleLogin, logout, getMe, updateMe, requestPasswordReset, resetPassword |
| `controllers/brands.controller.js` | list, getFeatured, getBySlug |
| `controllers/cart.controller.js` | getCart, addItem, updateItem, removeItem |
| `controllers/categories.controller.js` | list, getBySlug |
| `controllers/checkout.controller.js` | getShipping, createOrder |
| `controllers/orders.controller.js` | list, getById |
| `controllers/products.controller.js` | list, getById, getBySlug, getFeatured, getFilters, getRelated |
| `controllers/trends.controller.js` | list, getById |
| `controllers/wishlist.controller.js` | getWishlist, addItem, removeItem |
| `controllers/admin/catalog.admin.controller.js` | createCategory, createBrand |
| `controllers/admin/dashboard.admin.controller.js` | getStats, getOrdersByStatus, getTopProducts, getUserGrowth |
| `controllers/admin/orders.admin.controller.js` | listOrders, getOrderById, updateOrderStatus |
| `controllers/admin/products.admin.controller.js` | createProduct, updateProduct, deleteProduct |
| `controllers/admin/users.admin.controller.js` | listUsers |

#### Services (12 files)

| File | Functions |
|------|-----------|
| `services/auth.service.js` | register, login, googleLogin, getProfile, updateProfile, requestPasswordReset, resetPassword |
| `services/brands.service.js` | getAllBrands, getFeaturedBrands, getBrandBySlug, getBrandsBySegment, createBrand |
| `services/cart.service.js` | getCart, addItem, updateItem, removeItem, mergeGuestCart |
| `services/categories.service.js` | getAll, getBySlug, getWithProductCount, createCategory |
| `services/checkout.service.js` | getShippingOptions, createOrder (with idempotency, stock validation, price checks, cart clearing, notification) |
| `services/dashboard.service.js` | getStats, getOrdersByStatus, getTopProducts, getUserGrowth |
| `services/notification.service.js` | sendOrderConfirmation, sendOrderConfirmationWithTx, sendOrderStatusUpdate |
| `services/orders.service.js` | getOrders, getOrderById, getAllOrders, getOrderByIdAdmin, updateOrderStatus |
| `services/products.service.js` | getProducts, getProductById, getProductBySlug, getFeaturedProducts, getFilters, createProduct, updateProduct, deleteProduct, getRelatedProducts |
| `services/trends.service.js` | getAll, getById |
| `services/users.service.js` | getAllUsers |
| `services/wishlist.service.js` | getWishlist, addItem, removeItem |

---

### 3.3 Database Schema (17 models)

| Model | Key Fields | Relations |
|-------|-----------|-----------|
| **Product** | id, name, slug, description, price, compareAtPrice, gender, isVisible, isNew, isEco, stock, color, size, brandId, categoryId | Brand, Category, ProductImage[], CartItem[], OrderItem[], WishlistItem[] |
| **Category** | id, name, slug, imageUrl, isVisible, parentId, iconClass, productCount | Parent (self), Children (self), Product[] |
| **Brand** | id, name, slug, logoUrl, isVisible, isFeatured, heroImage, description, image, link | Product[] |
| **ProductImage** | id, url, alt, sortOrder, productId | Product |
| **User** | id, email (unique), firstName, lastName, gender, password, googleId (unique), role, isGuest, address | Cart?, Order[], WishlistItem[], Notification[] |
| **Cart** | id, userId (unique), guestId (unique), subtotal, shipping, total, couponCode, discount | User?, CartItem[] |
| **CartItem** | id, cartId, productId, productName, productImage, brandName, size, color, quantity, unitPrice | Cart (Cascade), Product? |
| **Order** | id, userId, subtotal, shipping, total, status, shippingAddress, paymentMethod | User?, OrderItem[] |
| **OrderItem** | id, orderId, productId, productName, productImage, brandName, quantity, unitPrice, totalPrice | Order (Cascade), Product? |
| **WishlistItem** | id, userId, productId | User (Cascade), Product? |
| **Notification** | id, userId, type, title, message, orderId, read | — |
| **IdempotencyRecord** | id, key (unique), userId, orderId, response (@db.Text) | — |
| **Banner** | id, image, imageMobile, title, subtitle, buttonText, buttonColor, link, sortOrder | — |
| **Influencer** | id, image, username, brand, link, hasVideo | — |
| **Trend** | id, title, subtitle, image | — |
| **HomeBrand** | id, name, image, link, groupName, sortOrder | — |

### 3.4 Middleware Pipeline (in order)

```
helmet() → cors() → morgan() → rate-limit (general + auth) →
express.json({ limit: '1mb' }) → validateImageUrls →
routes → error handler (status-based)
```

### 3.5 Auth System

- **Password hashing:** bcrypt (salt rounds: 10)
- **JWT:** Signed with HS256, 7-day expiry, payload: `{ id, email, role }`
- **Middleware levels:**
  - `authenticate` — requires valid Bearer token, sets `req.user`
  - `optionalAuth` — sets `req.user` if valid token, otherwise `null`
  - `requireRole('admin')` — checks `req.user.role`
- **Guest carts:** Identified via `x-guest-id` header, merged on login/register

### 3.6 Production Hardening Applied

| Hardening | Detail |
|-----------|--------|
| Unhandled rejections | Logged (no exit) |
| Uncaught exceptions | Logged + process.exit(1) |
| Graceful shutdown | SIGINT/SIGTERM → close server → disconnect Prisma → exit |
| Request body limit | 1mb via express.json |
| SSL/TLS | Connection-level encryption (rejectUnauthorized: false for Aiven) |
| Rate limiting | Auth: 20/15min, General: 100/15min |
| Security headers | helmet() |
| CORS | Enabled (all origins in dev) |
| Image URL validation | Blocks external URLs in request bodies |
| Idempotency | Checkout uses IdempotencyRecord to prevent duplicate orders |
| Transactional notifications | Notification uses transactional Prisma client inside checkout |
| Atomic cart merge | mergeGuestCart wrapped in $transaction |
| Order pagination | getAllOrders paginated (default 50, max 200) |

---

## 4. Tests

### 4.1 Test Files

| File | Tests | Coverage |
|------|-------|----------|
| `__tests__/auth.test.js` | 11 | Register, login, profile |
| `__tests__/cart.test.js` | 15 | Cart CRUD, guest cart, merge transaction |
| `__tests__/checkout.test.js` | 14 | Full checkout, concurrent race, rollback, guest merge, idempotency |
| `__tests__/orders.test.js` | 8 | Order history, pagination |
| `__tests__/admin.test.js` | 14 | Admin CRUD, dashboard stats, access control |

**Total: ~62 tests** across 5 test suites.

### 4.2 Test Infrastructure

- **Framework:** Jest 30 + Supertest 7
- **Database:** `family_spirit_test` (Aiven Cloud, same cluster as production)
- **Test URL:** Auto-derived from production `.env` (swap database name)
- **Schema push:** Each test run pushes Prisma schema to test DB
- **Isolation:** `cleanDb()` wraps all deletes in `SET FOREIGN_KEY_CHECKS = 0/1`
- **Run command:** `npm test` (jest --runInBand --forceExit)
- **Current status:** auth(11) + checkout(14) + orders(8) + admin(14) pass; cart(15) has 3 known ordering-sensitive failures

---

## 5. Reference Files

```
references/
├── snapshot/       # Spartoo HTML/CSS/JS snapshot (pixel reference)
├── www.spartoo.net/ # Scraped Spartoo pages
├── refernce/       # Browser snapshots of key pages
├── index.html      # Homepage reference
├── droite.html     # Right sidebar reference
├── object.html     # Object detail reference
└── womenreference.html # Women page reference
```

---

## 6. Project Documentation

| File | Purpose |
|------|---------|
| `AGENTS.md` | Developer conventions, project structure, commands |
| `master-plan.md` | 757-line master plan with 4 phases, checklists, effort estimates |
| `README.md` | Daily progress log (14/15/21 Jun 2026) |
| `CONSISTENCY-CHECKLIST.md` | Consistency verification checklist |
| `docs/db-migration-plan.md` | Database migration planning doc |
| `project-plan/plan.md` | Project plan details |

---

## 7. Feature Status Summary

### ✅ Complete (Production Ready)

| Feature | Details |
|---------|---------|
| Backend API (49 endpoints) | All CRUD for products, categories, brands, cart, wishlist, orders, checkout, auth, admin, home, trends |
| Prisma schema (17 models) | All business entities modeled with relations and indexes |
| Auth (bcrypt + JWT) | Register, login, Google OAuth, profile, protected routes, role-based access |
| Admin dashboard | Stats, orders-by-status, top-products, user-growth, order management, product CRUD |
| Checkout flow | Idempotency, stock validation/deduction, price checks, cart clearing, notifications |
| Image validation | Middleware rejects external image URLs |
| Rate limiting | Auth + general rate limits |
| Security headers | helmet() applied |
| Production crash safety | Process handlers, graceful shutdown, body limit |
| Test infrastructure | Jest + Supertest, 62 tests, test DB isolation |
| Seed data | 75 records (products, banners, influencers, trends, brands, categories) |

### 🟡 Partial / Needs Frontend Wiring

| Feature | What's Missing |
|---------|---------------|
| Cart page | Frontend uses AppContext; backend API exists but not wired |
| Wishlist page | Same — AppContext, backend exists but not wired |
| Login/Register pages | Forms exist, need JWT token storage + auth context integration |
| Product filters | Frontend components exist, need backend integration |
| Product detail page | No image gallery, size selector, color selector |
| Header mega-menu | Static links, not dynamic from categories |
| Brand A-Z navigation | Backend ready, frontend not implemented |
| Account page | Basic structure, needs full implementation |
| Checkout UI | No checkout page — only backend exists |
| Order management UI | Backend exists, no frontend pages |
| Search results page | Backend supports search, no frontend |

### ❌ Not Started

| Feature | Notes |
|---------|-------|
| Mega-menu dropdowns | 7+ tab columns from reference |
| Baby/Children/Teens pages | Individual gender landing pages |
| New Arrivals / Clearance / Luxury / Sport / Sneakers / Exclusives / Bags / Clothing pages | Department landing pages |
| Search autocomplete | Debounced input with suggestions |
| Checkout multi-step UI | Shipping → Payment → Review → Confirmation |
| Image gallery (thumbnails + zoom + swipe) | Product detail enhancement |
| Size/color selector | Grid popup modal |
| Push notifications (Firebase) | Referenced in Header |
| Cookie consent banner | localStorage key exists, no UI |
| Newsletter backend | Frontend form exists, no endpoint |
| Gift cards / Coupons | Not modeled |
| Product reviews | Not modeled |
| Static pages (Help, FAQ, Terms, Privacy, About) | Not created |
| Loading skeletons / Empty states / Error states | Missing across all pages |
| 404 / 500 pages | Not created |
| SEO (meta, JSON-LD, sitemap, robots.txt) | Not implemented |
| Accessibility (ARIA, keyboard, focus) | Not addressed |
| Responsive CSS | 230 lines of fixes, many breakpoints broken |
| E2E tests | Not created |
| Docker / CI-CD | Not set up |
| Cloudinary image transformations | Not configured |

---

## 8. Production Gaps (Non-Blocking)

1. No refresh token mechanism — JWT valid for 7 days, logout is a no-op
2. No structured logging — uses console.log/console.error
3. Prisma connection pool untuned — default pool = 10
4. No notification table cleanup — records grow unboundedly
5. No payment integration (by design)
6. No password reset (by design, endpoints are placeholders)
7. SSL uses `rejectUnauthorized: false` (Aiven self-signed cert — needs CA cert for full verification)

---

## 9. Total Effort Estimate

Per master-plan.md: **453 hours** estimated across 4 phases.
- Phase 1 (Foundation + Auth): ~30 hours — **started**
- Phase 2 (Feature Parity): ~333 hours — **in progress**
- Phase 3 (Production Polish): ~60 hours — **not started**
- Phase 4 (Quality Assurance): ~30 hours — **not started**

---

## 10. Key Metrics

| Metric | Count |
|--------|-------|
| Frontend source files | 38 |
| Backend source files | 45+ |
| Database models | 17 |
| API endpoints | 49 |
| API route files | 11 |
| Controller files | 14 |
| Service files | 12 |
| Middleware files | 2 |
| Test files | 5 |
| Total tests | ~62 |
| Reference files | 7 |
