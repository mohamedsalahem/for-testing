# PRODUCTION READINESS AUDIT — Family Spirit E-Commerce

**Date:** 22 Jun 2026
**Commit:** `751ac6e`
**Auditor:** Independent codebase review (all source files read and verified)

---

## SECTION 1 — BACKEND AUDIT

**Completion Score: 85%**
**Production Readiness Score: 70%**

### 1. Strengths

- **Clean layered architecture**: routes → controllers → services → Prisma. Each layer has a single responsibility.
- **Comprehensive Prisma schema**: 25 models covering products, cart, orders, checkout, auth, returns, wishlist, notifications, gift cards, coupons, pages, newsletters, audit log, idempotency.
- **Rate limiting on every endpoint group**: auth (20/15min), cart (100/15min), checkout (30/15min), wishlist (60/15min), admin (100/15min), general (200/15min).
- **Input validation**: Zod schemas on all 28 mutation endpoints via `validate()` middleware. Query validation on 5 GET endpoints.
- **Security middleware**: Helmet, CORS (production restricted), `sanitize-html` (XSS), request ID tracking, image URL validation.
- **Structured logging**: `req.log` in controllers, `createModuleLogger` in services — consistent `[timestamp] [level] [reqId] [module]` format.
- **Error handling**: Unified `AppError` class, global error handler, consistent error responses.
- **Transaction safety**: Cart merge, checkout, order cancellation use `$transaction` with rollback.
- **Idempotency**: Checkout uses idempotency keys to prevent duplicate orders.
- **Inventory management**: Stock deducted on order, restored on cancellation (inside transaction).
- **Account security**: 5-failed-attempt lockout with 15-minute cooldown, email verification (backend).
- **Soft delete**: Product and Order have `deletedAt` — queries exclude soft-deleted records.
- **Audit logging**: Admin CRUD operations logged to `AuditLog` table.
- **Test suite**: 20 unit test files (services + middleware) + 5 integration test files (full HTTP). Good mocking strategy with `mockCreatePrisma`.

### 2. Weaknesses

#### Critical

| Issue | Location | Detail |
|-------|----------|--------|
| **Email is non-functional in production** | `email.service.js:15-17` | Falls back to `console.log` when SMTP env vars unset. Order confirmations, password resets, verification emails silently logged to console. No email delivery in production. |
| **Audit log has no retention policy** | `AuditLog` model | Every admin action creates a row. No TTL, no cleanup, no archival. Will grow unbounded. |
| **No real tests for checkout race conditions** | `checkout.test.js:130-140` | The "prevents two users from buying the same last item" test runs sequentially in `--runInBand`, defeating its own purpose. True concurrent testing doesn't exist. |

#### High

| Issue | Location | Detail |
|-------|----------|--------|
| **GET endpoints lack query validation** | Most routes | Only 5 GET endpoints have Zod query validation. Remaining GET endpoints (cart, categories, brands-by-slug, home, etc.) accept arbitrary query params with no whitelist. |
| **Product color/size as flat strings** | `schema.prisma:21-22` | `color` and `size` are single `String?` fields on `Product`. Cannot represent multi-variant products (e.g., same product in red/blue in S/M/L). Each variant needs its own `Product` record. |
| **No pagination on home endpoints** | `home.service.js` | `/api/home/carousels`, `/api/home/brands`, `/api/home/banners`, `/api/home/trends` return all records with no limit/offset. |
| **No product search** | `products.service.js` | `getProducts` has a `search` param in the Zod schema but the Prisma query only filters by `isVisible`, `gender`, `categoryId`, `brandId`. The `search` field is never used in the `where` clause. |

#### Medium

| Issue | Location | Detail |
|-------|----------|--------|
| **`PrismaMariaDb` adapter with `ssl: false`** | `src/db/prisma.js:25` | Disabled SSL for Aiven MySQL because the adapter is incompatible with `ssl: true`/`ssl: {}`. Mitigated by Aiven's network-level encryption, but data-in-transit is not verified. |
| **Auth controller creates logger redundantly** | `auth.controller.js:5,23,41,57,74,87,99,109,121` | Each handler creates `const log = createLogger(req)` instead of using `req.log` from middleware. Works but inconsistent with other controllers. |
| **Mixed `console.log` in services** | `email.service.js` | Uses `logger.info/warn` but `logger` is created from `createLogger(null)` — request context is always `-`. Should use `createModuleLogger`. |
| **No database migration for relation hardening** | `prisma/migrations/` | Migration SQL exists at `20260622000002_relation_hardening/migration.sql` but was never applied. Current schema has the Prisma-level `onDelete` directives, but actual DB FKs may lack them. |
| **DTO only for products** | `src/dto/product.dto.js` | Only one DTO file exists. No DTOs for orders, users, cart items, etc. Inconsistent data shaping. |

#### Low

| Issue | Location | Detail |
|-------|----------|--------|
| `server/src/data/` and `server/src/middleware/` empty | Per `AGENTS.md` | Directories exist but are unused. Minor codebase clutter. |
| `updateMany` instead of `update` in checkout | `checkout.service.js:130` | Uses `tx.product.updateMany` even when updating a single product by ID (filtering by `id` in `where`). Works but semantically imprecise. |
| No global request timeout middleware | `app.js` | No `res.setTimeout` or `connect-timeout` middleware. Long-running queries hang indefinitely. |

### 3. Missing Features

| Feature | Impact | Notes |
|---------|--------|-------|
| Password reset email delivery | High | `requestPasswordReset` creates a DB token but SMTP is not configured. Token is never sent to user. |
| Email verification delivery | High | `sendVerificationEmail` creates a token but SMTP is not configured. User can never verify email. |
| Order confirmation email | Medium | `sendOrderConfirmation` called but silently fails to console. Customer never gets receipt. |
| Product search by name/keyword | Medium | `search` query param defined in Zod but never implemented in Prisma query. |
| Admin bulk product operations | Low | No bulk create/update/delete for products. Admin must do one at a time. |
| Product image management | Low | Only single upload endpoint. No reorder, no delete, no bulk upload for product images. |

### 4. Security Issues

| Severity | Issue | Location |
|----------|-------|----------|
| Medium | JWT_SECRET placeholder check only runs in non-test | `app.js:10` - Only checks when `NODE_ENV !== 'test'`. In production, a weak JWT_SECRET would be caught, but the check could be bypassed by setting NODE_ENV. |
| Low | Audit log silently fails | `products.admin.controller.js:7,18,29` - `auditService.log().catch(() => {})` — audit failures are silently swallowed. If audit logging is required by compliance, this is a gap. |
| Low | CORS configured but loose in non-production | `app.js:63-67` - When `CLIENT_URL` is unset and not production, CORS is wide open (`cors()`). Acceptable for dev, but a misconfiguration in staging could expose API. |

### 5. Performance Issues

| Severity | Issue | Location |
|----------|-------|----------|
| Medium | No pagination on home data endpoints | `home.service.js` - Carousels, brands, banners, trends return all records. With 100+ banners, this becomes a problem. |
| Low | No caching layer | No Redis, no in-memory cache, no ETag support. Every page load hits the database. |
| Low | N+1 not present | Verified — all loop-based queries are inside `$transaction`. No real N+1 exists. |

### 6. Database Issues

| Severity | Issue | Location |
|----------|-------|----------|
| Medium | Relation hardening migration not applied | `prisma/migrations/20260622000002_relation_hardening/` - Schema has `onDelete` directives but DB FKs may still lack them. |
| Medium | No `onDelete` on `AuditLog` | `AuditLog` has `userId String?` but no `@relation` — orphaned records if user deleted. Acceptable for audit logs, but inconsistent. |
| Low | `Cart.userId` is `@unique` | A user can have only one cart. This is correct for the business model but unusual for normalized schemas. |

### 7. Testing Gaps

| Gap | Detail |
|-----|--------|
| No unit tests for controllers | All 23 controller files have zero unit tests. Only integration tests cover controller logic. |
| No unit tests for email.service | `email.service.js` has no dedicated unit test file. |
| No unit tests for upload.service | `upload.service.js` has no unit test file. |
| Integration tests require real database | Tests use Aiven MySQL — no CI without DB access, no local development without cloud DB. |
| Race condition test is sequential | The "prevents two users" test runs serially — doesn't actually test concurrent checkout. |

---

## SECTION 2 — FRONTEND AUDIT

**Completion Score: 40%**
**Production Readiness Score: 25%**

### 1. Strengths

- **Clean folder structure**: pages/, components/, api/, context/, hooks/ — good separation of concerns.
- **Lazy image loading**: `LazyImage` component with IntersectionObserver.
- **Carousel hook**: `useCarousel` for prev/next scroll behavior.
- **Context state management**: Cart, wishlist, user, guestId in `useReducer` — suitable for this scope.
- **Password strength indicator**: Real-time validation on registration.
- **Google Sign-In integration**: OAuth flow works end-to-end.
- **Protected routes**: Wishlist and account pages wrapped in `<ProtectedRoute>`.
- **Cookie consent**: Implements `spartoo_cookie_consent` localStorage key requirement from AGENTS.md.

### 2. Weaknesses

#### Critical

| Issue | Location | Detail |
|-------|----------|--------|
| **No checkout page** | `App.jsx` | `CartPage` navigates to `/checkout` but no route exists. Checkout flow is completely missing — users cannot complete purchases. |
| **No order confirmation page** | `App.jsx` | After checkout, no success/confirmation page exists. No route defined. |
| **Hardcoded localhost API URL** | `api/client.js:1` | `http://localhost:3001/api` — will fail in production with no proxy configured in `vite.config.js`. |
| **No 404 catch-all route** | `App.jsx` | Navigation to undefined routes (including `/checkout`) produces a blank page. |
| **Cart not synced with backend** | `AppContext.jsx` | Cart state is initialized from `localStorage` but never fetched from backend on page load. `CartPage` calls `getCart()` on mount, but the context cart may be stale. |

#### High

| Issue | Location | Detail |
|-------|----------|--------|
| **15+ linked pages don't exist** | `Header.jsx`, `Footer.jsx` | Navigation links to: `/trends`, `/new-arrivals`, `/clearance`, `/exclusives`, `/sneakers`, `/sport`, `/luxury`, `/bags`, `/house`, `/beauty`, `/gift-card`, `/search`, `/student`, `/sponsor`, `/about`, `/help`, `/faq`, `/terms-and-conditions`, `/returns`, `/mobile-app` — none have routes. |
| **No password reset flow** | `LoginPage.jsx:72` | "Forgotten password?" link points to `/password_forgotten` — no route exists. |
| **No data protection/privacy page** | `RegisterPage.jsx` | Link to `/data_protection` — no route exists. |
| **No error boundaries** | `App.jsx` | No React error boundaries anywhere. A single component crash takes down the entire app. |
| **No loading states** | Multiple pages | `ProductsPage`, `CategoryPage`, `WomenPage`, `MenPage` fetch data without showing loading indicators. Users see blank areas. |

#### Medium

| Issue | Location | Detail |
|-------|----------|--------|
| **Search form has no handler** | `Header.jsx` | Search form submits a GET to `/search` (undefined) with `?q=`. No `onSubmit` handler prevents default navigation. |
| **Wishlist uses local state only** | `WishlistPage.jsx` | Reads from context `wishlist` (which comes from localStorage), but never syncs to backend API. Backend wishlist is completely unused by the frontend. |
| **Google Sign-In script error not handled** | `LoginPage.jsx:51` | `onGoogleScriptLoad` is set, but no fallback if the Google script fails to load. |
| **No TypeScript** | All files | Plain JSX with no type checking. Runtime errors from API response shape mismatches are silent. |
| **ESLint config is basic** | `eslint.config.js` | Uses `eslint-plugin-react-hooks` and `react-refresh` only. No accessibility rules, no import ordering. |

#### Low

| Issue | Location | Detail |
|-------|----------|--------|
| `CartPage` re-fetches from API on every action | `CartPage.jsx` | Quantity change triggers `apiUpdateCartItem` which calls `setCart(resp)` but doesn't dispatch to context. Then `useEffect` re-fetches entire cart. Redundant. |
| Duplicate brand API functions | `api/brands.js` | `getAllBrands()` and `getBrands()` both call `GET /api/brands` — identical functions. |
| `WomenPage` uses different filter layout than `MenPage` | `WomenPage.jsx` vs `MenPage.jsx` | Women uses `<HorizontalFilters>`, Men uses `<AdvancedFilters>`. Inconsistent UX. |

### 3. Missing Pages / Features

| Page | Route | Status | Impact |
|------|-------|--------|--------|
| Checkout | `/checkout` | **MISSING** | **BLOCKING** — cannot complete purchase |
| Order Confirmation | `/order-confirmation` | **MISSING** | **BLOCKING** — no post-purchase UX |
| Password Reset | `/password-forgotten`, `/password-reset` | **MISSING** | **HIGH** — cannot recover account |
| Trends | `/trends`, `/trends/:id` | **MISSING** | Medium — home page links to non-existent pages |
| Search Results | `/search` | **MISSING** | Medium — search form submits to undefined |
| New Arrivals | `/new-arrivals` | **MISSING** | Medium — header nav links to nowhere |
| Clearance | `/clearance` | **MISSING** | Medium — header/footer link |
| Exclusives | `/exclusives` | **MISSING** | Medium — header nav link |
| Gift Cards | `/gift-card` | **MISSING** | Medium — footer link |
| Help/FAQ | `/help`, `/faq` | **MISSING** | Low — footer links |
| About/Terms | `/about`, `/terms-and-conditions` | **MISSING** | Low — legal/compliance |
| Data Protection | `/data_protection` | **MISSING** | Low — GDPR compliance |
| 404 Page | * (catch-all) | **MISSING** | Medium — navigation to undefined routes shows blank |

### 4. API Integration Gaps

| Gap | Detail | Impact |
|-----|--------|--------|
| `/checkout` API exists but no frontend consumer | Backend has `POST /api/checkout`, `GET /api/checkout/shipping`, `POST /api/checkout/calculate`. Frontend has zero code to call these. | **CRITICAL** |
| `/api/orders` API exists but no frontend consumer | Backend has `GET /api/orders`, `GET /api/orders/:id`. Frontend has zero integration. | **HIGH** |
| `/api/verify-email` exists but no frontend | Backend has `POST /api/verify-email`. No frontend page to handle the verification link. | Medium |
| `/api/giftcards/validate` exists but no frontend | Backend validates gift cards. No frontend integration. | Low |
| `/api/coupons/validate` exists but no frontend | Backend validates coupons. CartPage has a promo code input but doesn't call it. | Medium |
| `/api/addresses` exists but no frontend CRUD | Backend has full address CRUD. Frontend has no address management. | Medium |
| Wishlist API not consumed | Backend wishlist endpoints exist. Frontend uses localStorage only. | Medium |

### 5. UX / UI Problems

| Issue | Detail |
|-------|--------|
| No checkout page | Users can add items to cart but cannot purchase them. Core business flow is broken. |
| No cart-to-checkout loading state | Clicking "Proceed to Checkout" navigates instantly to a blank page (undefined route). |
| No order history | Users cannot view past orders. No order status tracking. |
| No address management | Users cannot save, edit, or select shipping addresses. |
| No search results page | Search form submits with no visible feedback. |
| No error boundaries | Runtime errors show React error overlay (dev) or blank page (prod). |
| No skeleton loading states | Product lists appear empty while data loads. |

### 6. Performance Issues

| Issue | Detail |
|-------|--------|
| CartPage re-fetches entire cart on every mutation | Quantity change → API call → re-fetch GET /api/cart. Extra round trip. |
| No optimistic updates | Cart mutations wait for API response before updating UI. |
| No memoization on product grids | Product lists re-render entirely on filter change. No `React.memo` on `ProductCard`. |
| No lazy loading for page components | All page components are eagerly loaded. No `React.lazy` or code splitting. |
| HomePage fetches multiple endpoints on every render | Multiple `useEffect` calls for carousels, brands, banners, trends — no batched request. |

### 7. Security Issues

| Issue | Detail |
|-------|--------|
| localStorage JWT storage | Token stored in `localStorage` — vulnerable to XSS. Should use `httpOnly` cookies. |
| Wishlist uses client-side only | No backend sync — wishlist actions are invisible to server. |
| No input validation on search | Search form submits raw user input to `GET /search?q=` (undefined route). |

### 8. Technical Debt

| Item | Detail |
|------|--------|
| No tests | Zero test files in the frontend. No Jest, no Vitest, no React Testing Library. |
| No TypeScript | Plain JSX — runtime errors from API response shape changes are silent. |
| Hardcoded API URL | `http://localhost:3001/api` — must be changed for each environment. |
| No proxy in vite.config.js | Could use Vite proxy to avoid CORS issues in dev; instead relies on CORS middleware. |
| Duplicate brand functions | `getAllBrands` and `getBrands` are identical. |
| Inconsistent filter layouts | Women uses horizontal, Men uses sidebar. Different UX for same feature. |

---

## SECTION 3 — FULL SYSTEM (END-TO-END) AUDIT

**Overall Completion: 55%**
**Production Readiness: 20%**

### 1. End-to-End Flow Analysis

#### User Journey: Browse → Cart → Checkout → Order → History

| Step | Backend | Frontend | Status |
|------|---------|----------|--------|
| **1. Browse products** | `GET /api/products` — complete | `ProductsPage` — complete | ✅ DONE |
| **2. View product detail** | `GET /api/products/slug/:slug` — complete | `ProductDetailPage` — complete | ✅ DONE |
| **3. Add to cart** | `POST /api/cart/items` — complete | Context dispatch + API call — complete | ✅ DONE |
| **4. View cart** | `GET /api/cart` — complete | `CartPage` — complete | ✅ DONE |
| **5. Proceed to checkout** | — | Navigates to `/checkout` — **NO ROUTE** | ❌ **BROKEN** |
| **6. Create order** | `POST /api/checkout` — complete | No consumer | ❌ **BROKEN** |
| **7. Order confirmation** | `GET /api/orders/:id` — complete | No consumer | ❌ **BROKEN** |
| **8. View order history** | `GET /api/orders` — complete | No consumer | ❌ **BROKEN** |
| **9. Track order status** | `PUT /api/admin/orders/:id/status` — complete | No consumer | ❌ **BROKEN** |
| **10. Return request** | `POST /api/orders/:id/return-request` — complete | No consumer | ❌ **BROKEN** |

**Result**: The complete purchase flow breaks at step 5. All backend APIs for steps 5-10 are implemented but have zero frontend integration.

#### User Journey: Register → Login → Account

| Step | Backend | Frontend | Status |
|------|---------|----------|--------|
| **1. Register** | `POST /api/auth/register` — complete | `RegisterPage` — complete | ✅ DONE |
| **2. Login** | `POST /api/auth/login` — complete | `LoginPage` — complete | ✅ DONE |
| **3. Google login** | `POST /api/auth/google` — complete | GSI integration — complete | ✅ DONE |
| **4. View account** | `GET /api/auth/me` — complete | `AccountPage` — minimal (name/email + sign out) | ⚠️ PARTIAL |
| **5. Edit profile** | `PUT /api/auth/me` — complete | No consumer | ❌ **MISSING** |
| **6. Password reset** | `POST /api/auth/password-reset/request` + `confirm` — complete | No consumer | ❌ **MISSING** |
| **7. Email verification** | `POST /api/verify-email` — complete | No consumer | ❌ **MISSING** |
| **8. View order history** | `GET /api/orders` — complete | No consumer | ❌ **MISSING** |
| **9. Manage addresses** | CRUD on `/api/addresses` — complete | No consumer | ❌ **MISSING** |

**Result**: Auth flow works for basic login/register. All post-login features (profile editing, password reset, orders, addresses) are unimplemented on the frontend.

### 2. Broken Flows List (CRITICAL ONLY)

| # | Flow | Symptom | Root Cause |
|---|------|---------|------------|
| 1 | **Cart → Checkout** | "Proceed to Checkout" navigates to `/checkout` → blank page | No `/checkout` route in App.jsx |
| 2 | **Password Reset** | "Forgotten password?" link navigates to `/password_forgotten` → blank page | No route; backend API exists but no frontend |
| 3 | **Search** | Search form submission navigates to `/search?q=` → blank page | No `/search` route |
| 4 | **Navigation to 15+ pages** | Header/Footer links navigate to undefined routes → blank page | Missing routes for trends, exclusives, clearance, etc. |
| 5 | **Order completion → receipt** | After successful backend checkout, user sees... nothing | No order confirmation page |

### 3. Integration Problems

| Problem | Detail |
|---------|--------|
| **API URL hardcoded to localhost** | `api/client.js:1` — `http://localhost:3001/api`. Must be changed for production deployment or a proxy must be configured. |
| **Wishlist frontend doesn't use backend** | `WishlistPage` uses context state (from localStorage). Backend `GET/POST/DELETE /api/wishlist/items` has zero frontend consumers. |
| **CartPage promo code doesn't validate** | CartPage has a coupon input field but never calls `POST /api/coupons/validate`. |
| **Cart context not synced with backend** | On page load, cart context loads from localStorage. `CartPage` then calls `getCart()` from API. Both sources can conflict. |

### 4. Data Consistency Issues

| Issue | Detail |
|-------|--------|
| **Local cart vs API cart** | User adds item → context updates instantly + `POST /api/cart/items`. But on page reload, context initializes from localStorage (not API), causing potential inconsistency. |
| **Wishlist stored only in localStorage** | Logging out and back in loses wishlist. No cross-device sync. |
| **Guest cart merge on login** | Backend supports guest cart merging (`auth.service.js`), but frontend's `LoginPage` dispatches `SET_CART` with the API response — correct if API returns merged cart. |

### 5. Security Posture Summary

| Area | Rating | Notes |
|------|--------|-------|
| Backend XSS | ✅ GOOD | `sanitize-html` on all input, DOMPurify on frontend |
| Backend Auth | ✅ GOOD | JWT with refresh tokens, rate limiting, account lockout |
| CORS | ⚠️ ADEQUATE | Production-restricted with `CLIENT_URL`, open in dev |
| DB Credentials | ✅ GOOD | Stored in `.env`, gitignored |
| Frontend Token Storage | ❌ WEAK | JWT in `localStorage` — XSS-vulnerable |
| HTTPS | ⚠️ UNKNOWN | No enforcement in code. Depends on deployment. |
| Input Validation | ✅ GOOD | Zod on all mutation endpoints |
| Audit Trail | ⚠️ ADEQUATE | Admin actions logged, but no retention policy |

### 6. Scaling Risks

| Risk | Detail |
|------|--------|
| **No caching** | Every page load hits MySQL. With 100+ concurrent users, home page (4 queries) and product listing + filtering will create significant load. |
| **No read replicas** | All queries hit a single Aiven MySQL instance. No read/write splitting. |
| **No connection pooling beyond Prisma** | Prisma adapter manages 5-10 connections. Under load, this become a bottleneck. |
| **Unpaginated home endpoints** | `/api/home/carousels`, `/api/home/brands`, `/api/home/banners`, `/api/home/trends` have no pagination. |
| **No CDN for product images** | Images served from Cloudinary via URLs, but no CDN caching strategy visible. |
| **Aiven free-tier database** | The current Aiven instance has limited connections and performance. Not production-scalable. |

### 7. Production Deployment Risks

| Risk | Detail |
|------|--------|
| **No checkout flow** | Users cannot purchase. Deploying to production in this state would be catastrophic. |
| **SMTP not configured** | Order confirmations, password resets, verification emails silently fail. |
| **JWT stored in localStorage** | Token can be stolen via XSS. HttpOnly cookies would be more secure. |
| **No HTTPS enforcement** | No middleware to redirect HTTP to HTTPS. |
| **Hardcoded localhost API** | Frontend will fail to connect in production without manual URL change. |
| **No CI/CD pipeline** | No GitHub Actions, no automated deployment scripts visible. |
| **No monitoring/logging infrastructure** | No Sentry, no DataDog, no structured error reporting in production. |

---

## FINAL VERDICT

### NOT READY

The system has a solid backend foundation (85% complete, 70% production-ready) but the frontend is severely incomplete (40% complete, 25% production-ready). The core purchase flow — browse → cart → checkout → order → confirmation — is **broken** at the checkout step, making the application non-functional as an e-commerce platform.

---

### ESTIMATED WORK REQUIRED

| Layer | Work | Estimate |
|-------|------|----------|
| **Backend fixes** | SMTP config for email delivery, query validation on remaining GET endpoints, apply relation hardening migration, add DTOs for all models, add pagination to home endpoints, implement product search | **2-3 weeks** |
| **Frontend fixes** | Build checkout page, order confirmation page, order history page, password reset flow, address management, 404 page, 15+ missing pages or redirect them | **4-6 weeks** |
| **Full system integration** | Sync wishlist frontend↔backend, connect coupon validation, fix API URL for deployment, add error boundaries, add loading states, implement tests (both layers) | **2-3 weeks** |
| **Production hardening** | HTTPS enforcement, JWT httpOnly cookies, CI/CD pipeline, monitoring (Sentry), caching layer, CDN for images | **2-3 weeks** |

**Total estimated work: 10-15 weeks**

---

### CRITICAL PATH (TOP 10 MUST FIX ITEMS)

Ranked by production impact:

| # | Item | Layer | Impact | Effort |
|---|------|-------|--------|--------|
| 1 | **Build checkout page (frontend)** — connect to `POST /api/checkout`, create shipping form, payment flow | Frontend | **BLOCKING** | 2-3 weeks |
| 2 | **Build order confirmation page** — show order summary after successful checkout | Frontend | **BLOCKING** | 3-5 days |
| 3 | **Configure SMTP** — set SMTP_HOST/USER/PASS in production env so emails actually send | Backend/DevOps | **CRITICAL** | 1 day |
| 4 | **Fix API URL for production** — use env variable or Vite proxy instead of hardcoded localhost | Frontend | **CRITICAL** | 1 day |
| 5 | **Add 404 catch-all route** — prevent blank pages on undefined routes | Frontend | **HIGH** | 1 hour |
| 6 | **Build password reset flow** — frontend pages for forgotten password and reset | Frontend | **HIGH** | 3-5 days |
| 7 | **Sync wishlist with backend** — consume `GET/POST/DELETE /api/wishlist/items` from WishlistPage | Frontend | **HIGH** | 2-3 days |
| 8 | **Implement product search** — connect `search` query param in `products.service.js` Prisma query | Backend | **HIGH** | 1 day |
| 9 | **Apply relation hardening migration** — run prisma migrate deploy to enforce FK constraints | Backend/DevOps | **MEDIUM** | 1 hour |
| 10 | **Add pagination to home endpoints** — limit carousels, brands, banners, trends results | Backend | **MEDIUM** | 1 day |

---

*Audit performed on 2026-06-22. Codebase at commit `751ac6e`.*
