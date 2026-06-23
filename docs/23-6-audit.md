# FULL SYSTEM AUDIT — 23 June 2026

> **Project:** Family Spirit e-commerce  
> **Type:** Production readiness audit  
> **Scope:** Frontend (React 19 SPA), Backend (Express 5 API, Prisma 7.8 / MySQL), UI Reference (Spartoo snapshot)  
> **Score:** 62/100 — **HIGH RISK**  
> **Auditor:** Senior software architect (read-only analysis)

---

## 1. SYSTEM OVERVIEW

### Architecture

| Layer | Technology | Details |
|-------|-----------|---------|
| Frontend | React 19 SPA (Vite 8, ESM) | 40 pages, 14 components, 3 hooks, 13 API modules |
| Backend | Express 5 (CommonJS) | 75 endpoints, 18 route files, 28 Zod schemas, 20+ services |
| Database | MySQL (Aiven Cloud) | Prisma 7.8 ORM, MariaDB adapter, 26 models |
| Reference | Spartoo HTML/CSS/JS snapshot | ~600MB, 3 CSS files (23,684 lines CSS), icon font |

### UI System (Spartoo Reference)

The Spartoo reference defines a complete design system extracted from `references/snapshot/`:

- **Layout**: Two-column `#gauche` (20%) + `#droite` (80%) for listing pages; single-column `#contentTop` + `#content` for static/cart pages; `.contentG_compte` + `.contentD_compte` for account
- **Class conventions**: `panier_*` (cart), `dis_*` (product display), `home_*` (home), `adv_*` (filters), `btn-*` (buttons: `btn-noir`, `btn-vert`, `btn-rouge`, `btn-blanc`), `icon-*` (icon font: 60+ icons), `vignette_*` (discount badges), `blocLevel*` (static content), `.inputGrey` (form inputs), `.registration_error` (validation)
- **Structural IDs**: `#parent`, `#header`, `#nav` / `#onglets`, `#sban`, `#contenu`, `#gauche`, `#droite`, `#title_advanced_fil_ariane`, `#advanced_fil_ariane`, `#footer`
- **Brand token**: `#c30040` (primary red), discount badge 40×40px `border-radius: 50% 50% 50% 8px`, 3 product cards/row `calc(94%/3)`, content max-width 1200px

### Backend Integration

- 75 routes mapped across 18 files, all frontend API calls (13 modules) hit existing routes
- 20+ unused admin endpoints (no admin frontend exists)
- 7 unused public endpoints (featured products, banners, trends, brands, addresses, coupons, gift cards) — backend ready, frontend never calls them

---

## 2. FRONTEND AUDIT

### Page Inventory

| Route | Page | Loading | Error | Empty | Data Source | Status |
|-------|------|---------|-------|-------|-------------|--------|
| `/` | HomePage | ✅ | ✅ | ⚠️ `null` return | API | ✅ Complete |
| `/women` | WomenPage | ✅ | ✅ | ❌ No empty state for 0 products | API via shared hook | ✅ Complete |
| `/men` | MenPage | ✅ | ✅ | ❌ No empty state for 0 products | API via shared hook | ✅ Complete |
| `/:gender/:subcategory` | CategoryPage | ✅ | ✅ | ❌ No empty state | API via shared hook | ✅ Complete |
| `/products` | ProductsPage | ✅ | ✅ | ✅ | API | ✅ Complete |
| `/products/:slug` | ProductDetailPage | ✅ | ✅ | ✅ "not found" | API | ✅ Complete |
| `/new-arrivals` | NewArrivalsPage | ✅ | ✅ | ❌ | API via shared hook | ✅ Complete |
| `/clearance` | ClearancePage | ✅ | ✅ | ❌ | API via shared hook | ✅ Complete |
| `/exclusives` | ExclusivesPage | ✅ | ✅ | ❌ | API via shared hook | ✅ Complete |
| `/sneakers` | SneakersPage | ✅ | ✅ | ❌ | API via shared hook | ✅ Complete |
| `/sport` | SportPage | ✅ | ✅ | ❌ | API via shared hook | ✅ Complete |
| `/luxury` | LuxuryPage | ✅ | ✅ | ❌ | API via shared hook | ✅ Complete |
| `/bags` | BagsPage | ✅ | ✅ | ❌ | API via shared hook | ✅ Complete |
| `/beauty` | BeautyPage | ✅ | ✅ | ❌ | API via shared hook | ✅ Complete |
| `/eco-friendly` | EcoFriendlyPage | ✅ | ✅ | ❌ | API via shared hook | ✅ Complete |
| `/cart` | CartPage | ❌ **Broken** (bare heading) | ⚠️ Partial (silent catch) | ✅ `#emptyCart` | API | ⚠️ Partial |
| `/checkout` | CheckoutPage | ❌ **Broken** (bare heading) | ✅ Inline | ✅ Redirect | API | ⚠️ Partial |
| `/order-confirmation` | OrderConfirmationPage | ❌ **Missing** | ❌ **Missing** | ⚠️ Partial | `location.state` only | ❌ **Broken** |
| `/orders` | OrdersPage | ✅ | ✅ | ✅ `#emptyCart` | API | ✅ Complete |
| `/orders/:id` | OrderDetailPage | ✅ | ⚠️ `.error` class not `#emptyCart` | ✅ | API | ⚠️ Partial |
| `/wishlist` | WishlistPage | ✅ | ❌ **Missing** (silent `console.error`) | ✅ | API | ⚠️ Partial |
| `/login` | LoginPage | ✅ | ✅ `.registration_error` | N/A | API | ✅ Complete |
| `/register` | RegisterPage | ✅ | ✅ `.registration_error` | N/A | API | ✅ Complete |
| `/password_forgotten` | ForgotPasswordPage | ✅ | ✅ | N/A | API | ✅ Complete |
| `/reset-password` | ResetPasswordPage | ✅ | ✅ | N/A | API | ✅ Complete |
| `/verify-email` | VerifyEmailPage | ✅ "Verifying..." | ✅ | N/A | API | ✅ Complete |
| `/account` | AccountPage | ✅ | ✅ | N/A | API | ✅ Complete |
| `/brands` | BrandsPage | ✅ | ✅ | ✅ | API | ✅ Complete |
| `/brands/:slug` | BrandDetailPage | ✅ | ✅ | ✅ | API | ✅ Complete |
| `/trends` | TrendsPage | ⚠️ `window.location.href` | ⚠️ | ✅ | API | ⚠️ Partial |
| `/trends/:id` | TrendDetailPage | ⚠️ `<a>` not `<Link>` | ⚠️ | ✅ | API | ⚠️ Partial |
| `/help` | HelpPage | N/A (static) | N/A | N/A | Static | ✅ Complete |
| `/faq` | FAQPage | N/A (static) | N/A | N/A | Static | ✅ Complete |
| `/terms-and-conditions` | TermsPage | N/A (static) | N/A | N/A | Static | ✅ Complete |
| `/gift-voucher` | GiftVoucherPage | N/A (static) | N/A | N/A | Static | ⚠️ Non-interactive |
| `/student` | StudentPage | N/A (static) | N/A | N/A | Static | ⚠️ Layout mismatch |
| `/privacy` | PrivacyPolicyPage | N/A (static) | N/A | N/A | Static | ✅ Complete |
| `/returns` | ReturnsPage | N/A (static) | N/A | N/A | Static | ✅ Complete |
| `/data-protection` | DataProtectionPage | N/A (static) | N/A | N/A | Static | ✅ Complete |
| `*` | NotFound | N/A | N/A | N/A | Static | ⚠️ Inline styles |

### Missing Pages (Footer links that 404)

| Route | Source |
|-------|--------|
| `/accessories` | Footer "Bags & accessories" |
| `/large-sizes` | Footer "Large sizes" |
| `/legal-mentions` | Footer "Legal Mentions" |
| `/marketplace` | Footer "Marketplace" |
| `/about` | Footer "Who is SPARTOO?" |
| `/digital-service-act` | Footer "Digital Service Act" |
| `/mobile-app` | Footer "Download the application" |
| `/sponsor` | Footer "Sponsor your friends" |
| `/trends-fashion` | Footer "Trends" link |

### Broken Navigation

| Location | Current Target | Should Target | Impact |
|----------|---------------|---------------|--------|
| Header "Returns" | `/` | `/returns` | Goes to homepage |
| Header "Help & Contact" | `/` | `/help` | Goes to homepage |
| Header gift card image (×4) | `/` | `/gift-voucher` | Goes to homepage |
| Footer (ALL links) | `<a href>` not `<Link>` | — | Full page reloads on every click |
| HomePage hero banners (×5) | `window.location.href` / Spartoo `.php` URLs | React Router routes | Full page reload or 404 |

### Spartoo `.php` URLs Still in Code

| Location | URL | Should Be |
|----------|-----|-----------|
| HomePage hero banner | `/Dream-in-Green-b940.php` | Route or remove |
| HomePage hero banner | `/Eminence-b58890.php` | Route or remove |
| HomePage hero banner | `/Moony-Mood-b551.php` | Route or remove |
| HomePage hero banner | `/Carlington-b472.php` | Route or remove |
| RegisterPage privacy link | `/cnil.php` | `/privacy` |
| HomeSection "See all trends" | `/trends` (via `window.location.href`) | React Router |

### UI Consistency vs Reference

| Page | Reference Match | Notes |
|------|----------------|-------|
| WomenPage | ✅ Pixel-perfect | Correct `#parent` > `#contenu` > `#gauche`+`#droite`, sort bar, filter sidebar, product grid, pagination, rating form, recently-viewed |
| MenPage | ✅ | Same as WomenPage, only `gender` differs |
| All listing pages | ✅ | Same pattern as WomenPage |
| Login/Register | ✅ | `.contentGLogin`/`.contentDLogin`, `.inputGrey`, `.btn-vert` |
| Cart (empty) | ✅ | `#emptyCart`, `.panier_title` |
| Orders | ✅ | `.panier_*` classes |
| Account | ✅ | `.contentG_compte` + `.contentD_compte` |
| Static pages | ✅ | `.blocLevel*` layout |
| Cart (non-empty) | ⚠️ | Bare heading, no spinner |
| Checkout | ⚠️ | Heavy inline styles |
| OrderConfirmation | ❌ | No Spartoo `#contentTopThanks` layout |
| NotFound | ❌ | Inline styles, no Spartoo classes |
| StudentPage | ❌ | Uses `.info_livraison` instead of Spartoo student layout |

---

## 3. BACKEND INTEGRATION AUDIT

### Endpoint Coverage

| Area | Endpoints | Frontend Integration | Status |
|------|-----------|---------------------|--------|
| Auth | 9 | ✅ Login, register, Google OAuth, password reset, profile | ✅ Full |
| Products | 8 | ✅ Listing, detail, slug, related, filters | ✅ Full |
| Cart | 4 | ✅ Get, add, update, remove | ✅ Full |
| Checkout | 3 | ✅ Shipping, calculate, create order | ✅ Full |
| Wishlist | 3 | ✅ Get, add, remove | ✅ Full |
| Orders | 4 | ✅ List, detail, return request, return status | ⚠️ Returns have no UI |
| Categories | 2 | ✅ List, detail | ✅ Full |
| Brands | 3 | ✅ List, featured, detail | ⚠️ Featured unused |
| Home | 4 | ✅ Carousels, brands | ⚠️ Banners + trends unused |
| Reviews | 3 | ✅ Get, create, update | ❌ Create/update have no UI |
| Addresses | 4 | ✅ Full CRUD | ❌ Frontend uses `updateMe()` instead |
| Coupons | 1 | ✅ Validate | ❌ No coupon UI at checkout |
| Gift cards | 1 | ✅ Validate | ❌ No gift card UI |
| Admin | 20 | ✅ All exist | ❌ No admin frontend |

### Unused Backend Endpoints (frontend exports exist but never imported)

| Endpoint | Frontend Function | File |
|----------|-------------------|------|
| `GET /api/products/featured` | `getFeaturedProducts()` | `api/products.js` |
| `GET /api/home/banners` | `getHomeBanners()` | `api/home.js` |
| `GET /api/home/trends` | `getHomeTrends()` | `api/home.js` |
| `GET /api/brands/featured` | `getFeaturedBrands()` | `api/brands.js` |

### Unused Backend Endpoints (no frontend export exists)

| Endpoint | Purpose |
|----------|---------|
| `POST /api/addresses` | Create address |
| `PUT /api/addresses/:id` | Update address |
| `DELETE /api/addresses/:id` | Delete address |
| `POST /api/coupons/validate` | Validate coupon |
| `POST /api/giftcards/validate` | Validate gift card |
| `POST /api/products/:id/reviews` | Create review |
| `PUT /api/products/:id/reviews` | Update review |
| `POST /api/orders/:id/return-request` | Request return |
| `GET /api/orders/:id/return-status` | Check return status |
| All 20 admin endpoints | Admin panel |

---

## 4. FILTER SYSTEM AUDIT

### Working Filters (end-to-end)

| Key | Frontend | Backend Zod | Backend Where | Result |
|-----|----------|-------------|---------------|--------|
| `gender` | ✅ `useProductFilters` | ✅ string.max(20) | `where.gender = value` | ✅ |
| `category` | ✅ | ✅ string.max(50) | `Category.slug { contains }` | ✅ |
| `brand` | ✅ | ✅ string.max(50) | `Brand.name { contains }` | ✅ |
| `search` | ✅ ProductsPage | ✅ string.max(200) | `where.OR` 4-field | ✅ |
| `minPrice` | ✅ | ✅ coerce.number | `price.gte` | ✅ |
| `maxPrice` | ✅ | ✅ coerce.number | `price.lte` | ✅ |
| `size` | ✅ | ✅ string.max(20) | `size { contains }` | ✅ |
| `color` | ✅ | ✅ string.max(50) | `color { contains, insensitive }` | ✅ |
| `isNew` | ✅ | ✅ string.optional | `isNew = true` | ✅ |
| `isEco` / `ethical` | ✅ | ✅ both in schema | `isEco = true` | ✅ |
| `onSale` | ✅ | ✅ string.optional | `compareAtPrice { not: null }` | ✅ |
| `collection` | ✅ | ✅ string.max(50) | `Category.name { contains, insensitive }` | ⚠️ See bug |
| `trends` | ✅ | ✅ string.max(50) | `Category.name { contains, insensitive }` | ⚠️ See bug |
| `seller` | ✅ | ✅ string.max(50) | `Brand.name { contains, insensitive }` | ⚠️ See bug |
| `budget` | ✅ HorizontalFilters | ✅ enum inf/sup | Translated to minPrice/maxPrice | ✅ |
| `sort` | ✅ SortBar | ✅ 7-value enum | `buildOrderBy()` switch | ✅ |

### Broken Filters (accepted by Zod, silently ignored)

| Key | Zod Schema | `buildWhereClause` | Effect |
|-----|-----------|-------------------|--------|
| `model` | ✅ `string.max(100).optional()` | ❌ **Never referenced** | UI shows option, no results filtered |
| `country` | ✅ `string.max(50).optional()` | ❌ **Never referenced** | UI shows option, no results filtered |
| `toe_shape` | ✅ `string.max(50).optional()` | ❌ **Never referenced** | UI shows option, no results filtered |
| `heel` | ✅ `string.max(50).optional()` | ❌ **Never referenced** | UI shows option, no results filtered |
| `sort: 'oldest'` | ✅ In enum | ❌ No `case 'oldest'` | Falls to default (same as `newest`) |

### Critical Bug: Category/Brand Overwriting in `buildWhereClause`

The `collection`, `trends`, and `seller` filters re-spread `where.Category`/`where.Brand`, creating **additive AND conditions**:

```js
// buildWhereClause, products.service.js
// 1. category sets:           where.Category = { slug: { contains: ... } }
// 2. collection re-spreads:   where.Category = { ...where.Category, name: { contains: ... } }
//    → Results in AND: slug must match AND name must match (likely unintended)
// 3. trends re-spreads:       where.Category = { ...where.Category, name: { contains: ... } }
//    → trends.name overwrites collection.name, but slug still constrained
// 4. brand sets:              where.Brand = { name: { contains: ... } } (no mode: 'insensitive')
// 5. seller re-spreads:       where.Brand = { ...where.Brand, name: { contains: ..., mode: 'insensitive' } }
//    → seller.name overwrites brand.name AND adds case-insensitivity
```

If both `category` and `collection` are active, the query requires the product's `Category.slug` AND `Category.name` to both match — likely not what the user intended.

### Hardcoded Price Range

`getFilters()` returns:
```js
priceRange: { min: 0, max: 500 }  // hardcoded literal, not from DB
```

The price slider in `AdvancedFilters` displays this static range that never reflects actual product prices.

---

## 5. MISSING FEATURES

### Backend-Ready, Frontend Missing

| Feature | Backend | Frontend | Gap |
|---------|---------|----------|-----|
| Product Reviews | ✅ Full CRUD, Zod, composite unique | ❌ No submission UI on ProductDetailPage | Users can see reviews but not write them |
| Return Requests | ✅ Full backend, status tracking | ❌ No "Request Return" button on OrderDetailPage | Users cannot return orders |
| Coupon Validation | ✅ `POST /api/coupons/validate` | ❌ No coupon input at checkout | No discount codes |
| Gift Card Validation | ✅ `POST /api/giftcards/validate` | ❌ No gift card input at checkout | No gift cards |
| Address Management | ✅ Full CRUD, address service | ❌ AccountPage uses `updateMe()` for address field | No proper address book UI |

### Not Implemented at All

| Feature | Notes |
|---------|-------|
| Admin panel | 20 backend endpoints, zero frontend |
| Recently Viewed | Empty placeholder carousel on every listing page; no DB model |
| Product Comparison | Not in roadmap or code |
| Multi-language | English only |
| Currency switching | USD only |
| Product zoom | Static images only |
| Mobile app | Footer references it |

### Dead Code

| Item | Location | Why Dead |
|------|----------|----------|
| `getHomeBanners()` | `api/home.js` | Exported, never imported |
| `getHomeTrends()` | `api/home.js` | Exported, never imported |
| `getFeaturedProducts()` | `api/products.js` | Exported, never imported |
| `getFeaturedBrands()` | `api/brands.js` | Exported, never imported |
| `createAddress()` / `updateAddress()` / `deleteAddress()` | `api/addresses.js` | Exported, never imported |
| Empty "Recently viewed" carousel | All listing pages | Always rendered with zero children |
| CartPage loading state | `CartPage.jsx` | Bare `<h1>Shopping Bag</h1>`, no spinner |

---

## 6. BROKEN FLOWS

| Flow | Status | Details |
|------|--------|---------|
| Browse → Filter → Results | ⚠️ Works with issues | 4 filters silently ignored; Category/Collection AND bug; price range hardcoded |
| Search → Results → Product Page | ✅ Working | Full flow from header search |
| Cart → Checkout → Order | ⚠️ Partially broken | Cart: no spinner on load, silent catch on errors. Checkout: inline styles, not Spartoo. Order Confirmation: no API fallback, breaks on refresh |
| Login → Wishlist Merge | ✅ Working | Guest items merged via sequential API calls |
| Register → Wishlist Merge | ✅ Working | Same pattern |
| Cart Quantity Update | ✅ Working | Real-time API sync |
| Password Reset | ✅ Working | Full email flow |
| Email Verification | ⚠️ Works, security gap | Token has **no expiry** — no `expiresAt` on User model |
| Order History → Order Detail | ✅ Working | Paginated list with status badges |
| Account Profile Edit | ✅ Working | Editable fields, save to API, 401 redirect |
| Address Management | ❌ **Broken** | Backend has full CRUD, but frontend uses single text field via `updateMe()` |
| Review Submission | ❌ **Not implemented** | Backend ready, no UI |
| Return Request | ❌ **Not implemented** | Backend ready, no UI |
| Coupon at Checkout | ❌ **Not implemented** | Backend validates, no checkout input |
| Admin Dashboard | ❌ **Not implemented** | 20 endpoints, no frontend |

---

## 7. SECURITY GAPS

| Issue | Severity | Location |
|-------|----------|----------|
| Email verification token has no expiry | MEDIUM | `verification.service.js` — no `expiresAt` on User |
| JWT stored in localStorage | MEDIUM | Vulnerable to XSS (mitigated by sanitize-html) |
| `unhandledRejection` does not exit process | LOW | `app.js` — process may continue unstable |
| No CSRF protection | LOW | Stateless API, but no CSRF tokens |
| No admin IP whitelisting or MFA | LOW | Admin routes only guarded by JWT + role check |

---

## 8. FINAL VERDICT

### Production Readiness Score: **62/100**

### Risk Level: **HIGH**

### Assessment

The application is **functional for the core shopping loop** (browse → filter → view product → cart → checkout → order → history) but has **critical gaps**:

- **4 filters silently ignored** — users can select `model`, `country`, `toe_shape`, or `heel` in AdvancedFilters and get zero results with no feedback
- **OrderConfirmationPage breaks on refresh** — no API fetch, relies entirely on React Router `location.state`
- **CartPage and CheckoutPage have no spinner** — inconsistent with every other page's loading pattern
- **WishlistPage silently swallows errors** — network failure shows empty page with no error message
- **10 footer links 404** — users clicking Footer navigation encounter blank 404 pages
- **3 major features backend-ready but frontend missing** — reviews, returns, and coupons have zero UI
- **Category/Brand filter AND bug** — combining filters can produce silently incorrect results

### Top 10 Critical Issues to Fix

| # | Issue | Severity | Area |
|---|-------|----------|------|
| 1 | OrderConfirmationPage: no loading/error states, no API fetch fallback | CRITICAL | Frontend |
| 2 | CartPage broken loading state: bare `<h1>` with no spinner | HIGH | Frontend |
| 3 | 4 Zod-declared filters silently ignored: `model`, `country`, `toe_shape`, `heel` | HIGH | Backend |
| 4 | `buildWhereClause` Category/Brand overwriting bug with collection/trends/seller | HIGH | Backend |
| 5 | WishlistPage: no error state — fetch failures silently console.error'd | HIGH | Frontend |
| 6 | Email verification token has no DB-level expiry | MEDIUM | Backend |
| 7 | `getFilters()` returns hardcoded `priceRange: { min: 0, max: 500 }` | MEDIUM | Backend |
| 8 | 10 Footer links navigate to non-existent routes (404) | MEDIUM | Frontend |
| 9 | Header "Returns" and "Help & Contact" links both point to `/` | MEDIUM | Frontend |
| 10 | Address CRUD backend exists but frontend uses profile update instead | MEDIUM | Architecture |

---

## 9. RISK ANALYSIS

### 9.1 Overall Project Risk

| Dimension | Rating | Rationale |
|-----------|--------|-----------|
| **Production Readiness** | 🔴 62/100 | Core shopping loop works; 40% of surface area has issues |
| **Business Impact** | 🔴 HIGH | 4 silent filter failures directly impact conversion (users select filters that return zero results with no feedback). Cart→Checkout→Order flow has degraded UX (no loading indicators). Wishlist errors invisible to users |
| **User Experience** | 🟠 MEDIUM | Inconsistent loading/error states across pages (12 pages perfect, 4 broken, 1 critical). Footer navigation 404s on 10 links. Header navigation misroutes 6 links |
| **Security** | 🟢 LOW | No critical CVEs. XSS mitigated by sanitize-html. Main gaps: no-expiry verification tokens, localStorage JWT |
| **Maintainability** | 🟢 LOW | Shared `useProductFilters` hook eliminated 600+ lines of duplication. Clean 3-layer backend. 7 unused API exports are dead code but harmless |
| **Test Coverage** | 🔴 CRITICAL | Zero tests. No test framework installed. No lint/typecheck for backend. Every deploy is a manual gamble |
| **Data Integrity** | 🟠 MEDIUM | Idempotency on checkout prevents double-charges. Stock decrement uses `gte` guard. Category/Brand filter AND bug can silently produce incorrect result sets |
| **Scalability** | 🟠 MEDIUM | Prisma pagination works. No caching layer. No rate limiting on product listing (200 req/15min general limiter only). No database read-replica |
| **Dependency Health** | 🟢 LOW | Modern stack (React 19, Vite 8, Express 5, Prisma 7.8). No deprecated major deps |
| **Overall** | 🔴 HIGH RISK | Shippable for demo but NOT for production with real users. Core flows function but edge cases abound |

---

### 9.2 Backend Risk Breakdown

| Risk ID | Category | Issue | Likelihood | Impact | Risk Level | Mitigation |
|---------|----------|-------|-----------|--------|------------|------------|
| BE-01 | **Filter Integrity** | `model`, `country`, `toe_shape`, `heel` accepted by Zod but silently dropped in `buildWhereClause` | CERTAIN | MEDIUM | 🔴 HIGH — Users in AdvancedFilters see these options, select them, get empty/no-change results, assume site is broken. Directly impacts search relevance perception |
| BE-02 | **Query Logic** | `buildWhereClause` Category/Brand spread overwrite: `collection`+`category` creates unintended AND; `seller` silently replaces `brand` | HIGH | MEDIUM | 🔴 HIGH — Combining category+collection requires BOTH slug AND name to match (over-filtering). Using seller filter silently nullifies any brand filter. Users get empty or unexpected results with zero diagnostic feedback |
| BE-03 | **Data Accuracy** | `getFilters()` returns hardcoded `priceRange: { min: 0, max: 500 }` | CERTAIN | LOW | 🟠 MEDIUM — Price slider UI always shows 0-500 regardless of actual product prices. If a product costs $600, it appears within the slider range but can't be filtered above $500. Misleading for users |
| BE-04 | **Auth Security** | Email verification token stored without `expiresAt` | CERTAIN | MEDIUM | 🟠 MEDIUM — A leaked verification token from 2026 is still valid in 2030. Low exploit probability but no compensating control |
| BE-05 | **Auth Security** | JWT access tokens stored in localStorage (not httpOnly cookies) | CERTAIN | LOW | 🟠 MEDIUM — XSS vulnerability. Mitigated by sanitize-html whitelist (only b,i,em,strong,a,p,br,ul,ol,li,span allowed). If XSS is introduced in future, all tokens are exfiltratable |
| BE-06 | **Resilience** | `unhandledRejection` does not call `process.exit(1)` | MEDIUM | HIGH | 🟠 MEDIUM — Unlike `uncaughtException`, unhandled promise rejections leave the process in an indeterminate state. A single failed promise could corrupt subsequent requests |
| BE-07 | **Checkout** | Idempotency fallback key uses 5-minute time window | MEDIUM | HIGH | 🟠 MEDIUM — If checkout takes >5 minutes (slow network, payment processing), the fallback key changes and a retry creates a duplicate order. `SELECT ... FOR UPDATE` row-lock reduces but doesn't eliminate this window |
| BE-08 | **Data Loss** | No soft-delete on Orders or Cart items | LOW | HIGH | 🟠 MEDIUM — Accidental deletion of Cart or Order data is irreversible. Only Product has soft-delete (`deletedAt`) |
| BE-09 | **Rate Limiting** | Product listing endpoints have only generic 200 req/15min limiter | MEDIUM | LOW | 🟢 LOW — A single scraper could degrade listing performance for real users. No IP-based burst limiting |
| BE-10 | **Monitoring** | No health check beyond `GET /api/health` (just counts products) | MEDIUM | LOW | 🟢 LOW — No DB connection pool monitoring, no query performance tracking, no slow query logging |
| BE-11 | **Sort Bug** | `sort: 'oldest'` declared in Zod enum but falls through to default `{ createdAt: 'desc' }` (same as `newest`) | CERTAIN | LOW | 🟢 LOW — If frontend ever sends `sort=oldest`, it gets newest-first. Not currently exposed in UI, but the Zod declaration implies it should work |

**Backend Risk Summary: 2 CRITICAL, 4 MEDIUM, 2 LOW**

| Risk Bucket | Count | Key Drivers |
|-------------|-------|-------------|
| 🔴 HIGH | 2 | BE-01 (4 dead filters), BE-02 (Category/Brand AND bug) |
| 🟠 MEDIUM | 4 | BE-03 (hardcoded price range), BE-04 (no token expiry), BE-05 (localStorage JWT), BE-06 (unhandled rejection), BE-07 (idempotency window) |
| 🟢 LOW | 2 | BE-09 (rate limiting), BE-11 (oldest→newest) |

---

### 9.3 Frontend Risk Breakdown

| Risk ID | Category | Issue | Likelihood | Impact | Risk Level | Mitigation |
|---------|----------|-------|-----------|--------|------------|------------|
| FE-01 | **Order Flow** | OrderConfirmationPage has no loading/error states and no API fetch — relies entirely on `location.state` | CERTAIN | CRITICAL | 🔴 CRITICAL — Any user who refreshes the confirmation page, shares the URL, or navigates to it directly sees a blank/broken page with no order data. Lost order confirmation for every completed purchase on page refresh |
| FE-02 | **Loading UX** | CartPage and CheckoutPage render a bare `<h1>` heading while data loads — no spinner, no skeleton | CERTAIN | MEDIUM | 🔴 HIGH — Inconsistent with all other pages (which show `.loading` spinners). Users on slow connections see a static heading for 1-5 seconds with no loading indicator, likely clicking away |
| FE-03 | **Error Transparency** | WishlistPage silently catches fetch errors with `console.error` only — no user-facing error | HIGH | MEDIUM | 🔴 HIGH — If the wishlist API fails, the user sees an empty page with no error message, no retry button. Data loss is invisible |
| FE-04 | **Navigation** | 10 Footer links navigate to non-existent routes → 404 blank page | CERTAIN | LOW | 🟠 MEDIUM — Users clicking Footer links like "Legal Mentions", "Marketplace", "About" hit a bare 404 with inline styles (no Spartoo layout). Looks broken, erodes trust |
| FE-05 | **Navigation** | Header "Returns" and "Help & Contact" links point to `/` instead of `/returns` and `/help` | CERTAIN | LOW | 🟠 MEDIUM — Users are sent to homepage instead of the expected page. Minor frustration, but the links are in the header top-line — high visibility |
| FE-06 | **Navigation** | Footer uses `<a href>` for ALL links — full page reloads on every click | CERTAIN | LOW | 🟠 MEDIUM — SPA is destroyed and re-initialized on every footer navigation. Slow for users, wastes bandwidth, loses any in-memory state (cart additions, filter selections) |
| FE-07 | **Navigation** | HomePage hero banners use `window.location.href` and Spartoo `.php` URLs | CERTAIN | MEDIUM | 🟠 MEDIUM — 5 hero banners perform full page navigations. 4 of them go to `.php` URLs that don't exist (404). Only `/bags` works. The main promotional slots on the homepage are broken |
| FE-08 | **Filter UX** | No visual feedback when a filter produces zero results | HIGH | LOW | 🟠 MEDIUM — Users apply filters and see either no products (empty grid) or unchanged results. No "No products match your criteria" message on listing pages (unlike `/products` which shows "No products found.") |
| FE-09 | **Filter UX** | Empty "Recently viewed items" carousel rendered on every listing page | CERTAIN | LOW | 🟢 LOW — Visually noisy empty section with orphaned scroll arrows. No functional impact but looks incomplete |
| FE-10 | **State Loss** | Guest wishlist stored in memory only (no localStorage) | CERTAIN | LOW | 🟢 LOW — Guest users lose their wishlist on page refresh. Cart and token persist, but wishlist does not. Inconsistency in state persistence strategy |
| FE-11 | **Static Content** | GiftVoucherPage amount buttons are non-interactive (no cart add) | CERTAIN | LOW | 🟢 LOW — Users can see gift card options but not purchase them. "Contact" link in HelpPage also dead. Minor feature gaps |
| FE-12 | **Layout** | NotFound (404) and StudentPage use incorrect Spartoo layout classes | CERTAIN | LOW | 🟢 LOW — Visual inconsistency. StudentPage uses `.info_livraison` instead of Spartoo `.blocLevel*`. NotFound uses inline styles. Low traffic pages |

**Frontend Risk Summary: 1 CRITICAL, 3 HIGH, 5 MEDIUM, 3 LOW**

| Risk Bucket | Count | Key Drivers |
|-------------|-------|-------------|
| 🔴 CRITICAL | 1 | FE-01 (OrderConfirmationPage broken on refresh) |
| 🔴 HIGH | 3 | FE-02 (Cart/Checkout loading), FE-03 (Wishlist error), FE-01 |
| 🟠 MEDIUM | 5 | FE-04 (Footer 404s), FE-05 (Header misroutes), FE-06 (Footer full reloads), FE-07 (HomePage broken banners), FE-08 (zero-result feedback) |
| 🟢 LOW | 3 | FE-09 (empty carousel), FE-10 (guest wishlist), FE-11 (static dead links), FE-12 (layout mismatch) |

---

### 9.4 Combined Risk Matrix (Backend × Frontend)

```
                    Impact
              Low    Med    High   Critical
     Certain  BE-11  BE-03  BE-01  FE-01
              FE-09  FE-05  FE-02
Likelihood    FE-10  FE-06  FE-03
              FE-11  FE-07
              FE-12  FE-08
                     FE-04

     High            BE-02
                     FE-01

     Med     BE-09   BE-04  BE-06
                     BE-05  BE-07

     Low             BE-08
```

### 9.5 Critical Risk Paths (User-Facing Failures)

| Path | Risks Triggered | User Impact | Escalation |
|------|----------------|-------------|------------|
| **Complete a purchase → refresh confirmation page** | FE-01 | Order confirmation lost. User cannot verify order succeeded. May re-order (duplicate) or contact support | 🔴 CRITICAL |
| **Select filter → see no results** | BE-01, BE-02, FE-08 | User picks `model`, `country`, `toe_shape`, or `heel` → nothing happens. Or combines category + collection → over-filtered results with no feedback. User assumes site is broken | 🔴 HIGH |
| **Add items to wishlist as guest → refresh page** | FE-10 | All wishlist items disappear. User thinks items were deleted server-side | 🟠 MEDIUM |
| **Click Footer "Legal Mentions" → 404** | FE-04 | Static page shows bare 404. Legal compliance risk (mandatory legal notice may be missing) | 🟠 MEDIUM |
| **Click HomePage hero banner → 404** | FE-07 | Main promotional slot navigates to non-existent `.php` URL. Lost marketing/campaign traffic | 🟠 MEDIUM |
| **Slow connection → Cart/Checkout loads** | FE-02 | Static heading with no spinner for 1-5+ seconds. User may abandon cart | 🟠 MEDIUM |

### 9.6 Risk Heat Map by Feature Area

```
┌────────────────────┬─────────────────────────────────────┐
│ Feature Area       │ Risk Density                         │
├────────────────────┼─────────────────────────────────────┤
│ Order/Checkout     │ ████████████████████ 80% (CRITICAL) │
│ Filter/Search      │ ████████████████ 70% (HIGH)         │
│ Navigation/Routing │ ████████████ 50% (MEDIUM)           │
│ Auth/Security      │ ██████ 25% (MEDIUM)                 │
│ Wishlist/Cart      │ ██████ 25% (MEDIUM)                 │
│ Product Browse     │ ████ 15% (LOW)                      │
│ Static Content     │ ██ 8% (LOW)                         │
│ Admin Panel        │ Not evaluated (no frontend exists)  │
└────────────────────┴─────────────────────────────────────┘
```

### 9.7 Risk-Based Recommendation Priority

| Priority | Action | Risk Addressed | Effort Estimate |
|----------|--------|---------------|-----------------|
| P0 | Add API fetch fallback + loading/error states to OrderConfirmationPage | FE-01 (CRITICAL) | 2 hours |
| P0 | Implement `model`, `country`, `toe_shape`, `heel` in `buildWhereClause` or remove from UI/Zod | BE-01 (HIGH) | 1-4 hours |
| P1 | Fix `buildWhereClause` Category/Brand spread logic — use independent conditions instead of object spread | BE-02 (HIGH) | 2 hours |
| P1 | Add spinner/loading state to CartPage and CheckoutPage | FE-02 (HIGH) | 1 hour |
| P1 | Add user-facing error state to WishlistPage | FE-03 (HIGH) | 30 min |
| P2 | Fix Header "Returns" → `/returns`, "Help & Contact" → `/help`, gift card images → `/gift-voucher` | FE-05 (MEDIUM) | 15 min |
| P2 | Add `expiresAt` to email verification tokens (DB migration + service update) | BE-04 (MEDIUM) | 1 hour |
| P2 | Replace Footer `<a href>` with React Router `<Link>` | FE-06 (MEDIUM) | 1 hour |
| P2 | Add "No products match your criteria" empty state to listing pages | FE-08 (MEDIUM) | 30 min |
| P2 | Fix HomePage hero banner URLs to valid routes | FE-07 (MEDIUM) | 1 hour |
| P3 | Create 9 missing static pages (legal-mentions, marketplace, about, etc.) | FE-04 (MEDIUM) | 4 hours |
| P3 | Persist guest wishlist to localStorage | FE-10 (LOW) | 30 min |
| P3 | Remove empty "Recently viewed" carousel or implement real recently-viewed | FE-09 (LOW) | 1-8 hours |
| P3 | Query actual price range from DB in `getFilters()` instead of hardcoded 0-500 | BE-03 (MEDIUM) | 1 hour |
| P3 | Fix StudentPage layout class (`.info_livraison` → `.blocLevel*`) | FE-12 (LOW) | 15 min |
| P4 | Implement review submission UI on ProductDetailPage | Feature gap | 4 hours |
| P4 | Implement return request UI on OrderDetailPage | Feature gap | 4 hours |
| P4 | Add coupon/gift card input to CheckoutPage | Feature gap | 2 hours |
| P4 | Integrate proper address CRUD in AccountPage | Feature gap | 4 hours |

### 9.8 Deployment Verdict

> **🚫 Do NOT deploy to production in current state.**  
>  
> The **OrderConfirmationPage crash on refresh** (P0) is a show-stopper: every customer who completes a purchase and refreshes loses their confirmation. Combined with **4 silent filter failures** that produce empty/confusing results (P0), **3 HIGH-risk frontend UX gaps** (loading, errors, broken hero banners), and **10 Footer 404s**, the application will erode user trust within minutes of use.  
>
> Estimated time to P0/P1 readiness: **1-2 days** (addressing 6 critical-high issues).  
> Estimated time to full production readiness: **2-3 weeks** (including missing features, tests, and hardening).
