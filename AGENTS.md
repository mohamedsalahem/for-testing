# AGENTS.md

## Project structure

```
client/   Vite + React 19 SPA (ESM)
server/   Express 5 API (CommonJS)
references/  Spartoo snapshot for pixel reference
```

No root `package.json` — each package is independent.

## Commands

```sh
# frontend
cd client && npm install && npm run dev

# backend
cd server && npm install && npm start

# prisma
cd server && npx prisma generate
cd server && npx prisma migrate dev
cd server && npx prisma migrate deploy
cd server && npm run seed
cd server && npx prisma studio
```

- **Ports:** Vite dev = `5173` (default), Express = `3001`
- **No proxy** configured in vite.config.js. API calls go directly to `http://localhost:3001/api` (hardcoded in `client/src/api/client.js`).
- **No lint/typecheck/test** commands exist for the server. Client lint: `cd client && npm run lint`.
- **Database:** MySQL (Aiven Cloud) via Prisma 7.8.0 ORM (@prisma/adapter-mariadb). All data is stored in MySQL — no in-memory arrays. All routes use Prisma queries. Do not add raw SQL or hardcoded data.

## Conventions

- **API client** lives in `client/src/api/`. Add new endpoint functions there following `home.js` / `products.js` patterns.
- **Context** only — no Redux. Global state in `client/src/context/AppContext.jsx` (cart, wishlist, user via `useReducer`).
- **CSS** is from the Spartoo snapshot (`client/public/css/`). Do not modify. Use existing class names exactly as they appear in the reference.
- **Lazy loading:** Use `<LazyImage>` component (IntersectionObserver) for product/trend/influencer images.
- **Carousels:** Use `useCarousel` hook for prev/next scroll behavior.
- **Cookie consent key:** `spartoo_cookie_consent` in localStorage.
- **No tests** exist anywhere. No test framework installed.
- **Empty directories** `server/src/data/` and `server/src/middleware/` — do not add files unless required.

## Entrypoints

| Layer | File | Role |
|-------|------|------|
| Frontend | `client/src/main.jsx` | React DOM mount |
| Frontend | `client/src/App.jsx` | Router + AppProvider wrapper |
| Frontend | `client/src/api/client.js` | Base fetch (`apiGet`/`apiPost`) |
| Backend | `server/src/app.js` | Express server entry |
| Backend | `server/src/routes/` | All API route files |

## Session in progress — MenPage & Phase 4 (Auth & Account System)

### Goal
- Make MenPage.jsx structurally identical to WomenPage.jsx (same sections, same JSX hierarchy, only `gender='men'` differs)
- Fix all Header navigation links (replace Spartoo URLs with React Router `<Link>`)
- Implement Phase 4: password reset flow, email verification, profile editing, wishlist backend sync

### Constraints
- Reuse existing Spartoo layout patterns, classNames, form/button styles, loading/error/empty states exactly — no redesign, no new CSS
- Zero CSS files modified across entire Phase 4
- Wishlist: guest users keep localStorage; logged-in users sync via backend API
- Login/Register must merge guest wishlist into backend on auth success (backend deduplicates)

### Done
- **MenPage** (`client/src/pages/MenPage.jsx`) — structurally identical to WomenPage; only `gender='men'` differs in API calls
- **Header navigation** — replaced 130+ Spartoo-style URLs (`/chaussures-femmes-c178.php`) with React Router `<Link>` routes (`/women`, `/men`, `/cart`, etc.) in all `Footer.jsx`, `Header.jsx`, `HeaderMiddle.jsx`, `HeaderNav.jsx`, `HeaderNavBottom.jsx`, `SideMenu.jsx`
- **URL search params** — WomenPage and MenPage read `?category=`, `?brand=`, `?color=`, `?size=`, `?minPrice=`, `?maxPrice=`, `?page=`, `?sort=` from query string on mount
- **Phase 4.1 — Password Reset** — `ForgotPasswordPage.jsx` + `ResetPasswordPage.jsx` (Spartoo `.contentGLogin` layout); routes `/password_forgotten` and `/reset-password`; API `requestPasswordReset()` / `resetPassword()` in `client/src/api/auth.js`; backend routes `POST /api/auth/password-reset/request` and `POST /api/auth/password-reset/confirm` in `server/src/routes/auth.js`
- **Phase 4.2 — Email Verification** — `VerifyEmailPage.jsx` (reads `?token=` from URL, auto-calls `POST /api/verify-email`); route `/verify-email`; `client/src/api/verification.js` with `verifyEmail(token)`; backend `server/src/routes/verification.js` + `server/src/services/verification.service.js`
- **Phase 4.3 — Account Profile** — Updated `AccountPage.jsx` with editable form (firstName, lastName, email, address fields using `.inputGrey`); `PUT /api/auth/me` save; existing Spartoo button styles preserved
- **Phase 4.4 — Wishlist Backend Sync** — `AppContext.jsx`: `SET_WISHLIST` reducer, wishlist cleared on `LOGOUT`; `WishlistPage.jsx`: fetches `GET /api/wishlist` when logged in, maps items with `wishlistItemId`; `ProductCard.jsx`: heart icon calls `addToWishlist` / `removeWishlistItem` API when logged in, dispatches `WISHLIST_TOGGLE`; `LoginPage.jsx` + `RegisterPage.jsx`: merges guest wishlist items via `POST /api/wishlist` on auth success
- **Build** — `vite build` passes with 0 errors (1.62s)

### Full production audit (12 user flows, all pages)

| Flow | Page(s) | Loading | Error | Empty | Notes |
|------|---------|---------|-------|-------|-------|
| Register | RegisterPage | ✅ btn text change | ✅ `.registration_error` | N/A | ✅ wishlist merge on success |
| Login | LoginPage | ✅ btn text change | ✅ `.registration_error` | N/A | ✅ wishlist merge on success |
| Password Reset | ForgotPasswordPage, ResetPasswordPage | ✅ btn text change | ✅ `.registration_error` | N/A | ✅ client-side validation |
| Email Verify | VerifyEmailPage | ✅ "Verifying..." | ✅ message shown | N/A | ✅ auto-call on mount |
| Browse (Women) | WomenPage | ✅ `.loading` | ✅ inline + retry | ✅ "No products found" | ✅ URL params, sort, pagination |
| Browse (Men) | MenPage | ✅ `.loading` | ✅ inline + retry | ✅ "No products found" | ✅ identical to WomenPage |
| Product Detail | ProductPage | ✅ `.loading` | ✅ inline | N/A | ✅ size/color/qty, add to cart |
| Wishlist (guest) | WishlistPage, ProductCard | ✅ loading text | ✅ catch | ✅ empty msg + CTA | guest: localStorage |
| Wishlist (logged-in) | WishlistPage, ProductCard | ✅ loading text | ✅ catch | ✅ empty msg + CTA | logged-in: API + context |
| Cart → Checkout → Order Confirmation | CartPage, CheckoutPage, OrderConfirmationPage | ⚠️ bare `<div id="contentTop">` (no spinner) | ⚠️ Cart: silent catch on qty/remove; Checkout: inline error | ✅ `#emptyCart` | Checkout uses inline styles |
| Order History | OrdersPage | ✅ `.loading` | ✅ `.error` | ✅ `#emptyCart` | ✅ pagination, status badges |
| Order Detail | OrderDetailPage | ✅ `.loading` | ✅ `.error` | ⚠️ `.error` not `#emptyCart` | ✅ Spartoo `.panier_*` classes |
| Account Profile | AccountPage | ✅ `.loading` | ✅ `.error` | N/A | ✅ editable form, sign out |

### Minor issues spotted
1. **CartPage/CheckoutPage loading** — bare heading without spinner (inconsistent with site pattern).
2. **CartPage error handling** — `handleQuantity`/`handleRemove` silently catch errors (no user feedback).
3. **OrderConfirmationPage** — no fallback for direct navigation (no `location.state`); items array empty; only orderId from searchParams is preserved.
4. **OrderDetailPage empty state** — uses `<div className="error">` instead of Spartoo `<div id="emptyCart">`.
5. **HomePage links** — several raw `href="/<spartoo>.php"` remain (non-existent pages, out of scope).

### Key files modified this session
- `client/src/pages/MenPage.jsx` — full structural copy of WomenPage
- `client/src/pages/ForgotPasswordPage.jsx` — new
- `client/src/pages/ResetPasswordPage.jsx` — new
- `client/src/pages/VerifyEmailPage.jsx` — new
- `client/src/pages/AccountPage.jsx` — updated with edit form
- `client/src/pages/LoginPage.jsx` — wishlist merge on login
- `client/src/pages/RegisterPage.jsx` — wishlist merge on register
- `client/src/pages/WishlistPage.jsx` — backend API integration
- `client/src/components/ProductCard.jsx` — heart API toggle
- `client/src/context/AppContext.jsx` — SET_WISHLIST, LOGOUT clears wishlist
- `client/src/api/auth.js` — requestPasswordReset, resetPassword, updateMe
- `client/src/api/verification.js` — verifyEmail
- `client/src/api/wishlist.js` — getWishlist, addToWishlist, removeWishlistItem
- `client/src/App.jsx` — routes for /password_forgotten, /reset-password, /verify-email
- `server/src/routes/auth.js` — password-reset/request, password-reset/confirm, /me
- `server/src/routes/verification.js` — POST /verify-email
- `server/src/services/auth.service.js` — requestPasswordReset, resetPassword
- `server/src/services/wishlist.service.js` — addItem dedup
- `server/src/services/verification.service.js` — verifyEmail
- All Header/Footer/SideMenu components — Spartoo URL→Link migration

## Previous sessions summary

### Phase 5 — Security & Validation Hardening (completed)
| Area | File(s) | What |
|------|---------|------|
| **XSS sanitizer** | `server/src/middleware/sanitize.js` | Replaced insecure regex with `sanitize-html` (whitelist: `b,i,em,strong,a,p,br,ul,ol,li,span` only). |
| **Zod validation** | `server/src/middleware/validate.js` | 16 Zod schemas covering all mutation endpoints. |
| **Route validation** | `routes/auth.js`, `routes/wishlist.js`, `routes/admin.js` | All mutation endpoints pass through `validate()`. |
| **AppError** | `server/src/utils/AppError.js` | Unified error class; all 13 services migrated from legacy pattern. |
| **Logging** | `server/src/app.js` | Request ID (`req.id`) in error handler logs. |
| **Request ID** | `server/src/middleware/requestId.js` | Global UUID middleware, `x-request-id` header. |
| **Security headers** | `server/src/app.js` | `helmet()`, CORS restricted to `CLIENT_URL`. |

## Session in progress — Phase 5 (Product Discovery Pages)

### Goal
Create all missing pages (product discovery, static content) referenced by Header/Footer navigation, matching Spartoo HTML references pixel-perfectly.

### Done
- **Backend `onSale` filter** — `server/src/services/products.service.js` adds `compareAtPrice: { not: null }` when `filters.onSale === 'true'` (both `buildWhereClause` and `whereNoSearch` branches)
- **8 product listing pages** (follow WomenPage.jsx pattern: CategoryTree, HorizontalFilters, SortBar, Pagination etc.):
  - `NewArrivalsPage.jsx` — filter `isNew=true`, banner `/images/sban-news.jpg`
  - `ClearancePage.jsx` — filter `onSale=true`, banner `/images/sban-soldes.jpg`, default sort `discount_desc`
  - `ExclusivesPage.jsx` — filter `category=exclusives`, banner `/images/sban-exclusives.jpg`
  - `SneakersPage.jsx` — filter `category=sneakers`, banner `/images/sban-sneakers.jpg`
  - `SportPage.jsx` — filter `category=sport`, banner `/images/sban-sport.jpg`
  - `LuxuryPage.jsx` — filter `category=luxury`, banner `/images/sban-luxe.jpg`
  - `BagsPage.jsx` — filter `category=bags`, banner `/images/sban-bags.jpg`
  - `BeautyPage.jsx` — filter `category=beauty`, banner `/images/sban-beauty.jpg`
- **8 static content pages** (Spartoo `.blocLevel*` / `.info_livraison` layout):
  - `HelpPage.jsx` — accordion-style help sections (Before your order, Orders, Delivery, Returns)
  - `FAQPage.jsx` — accordion-style FAQ (Orders, Shipping, Returns, Account)
  - `TermsPage.jsx` — flat T&C document with 8 sections
  - `GiftVoucherPage.jsx` — gift card amount selector ($30-$150)
  - `StudentPage.jsx` — 20% student discount info + steps
  - `PrivacyPolicyPage.jsx` — privacy policy document (6 sections)
  - `ReturnsPage.jsx` — returns/refunds guide with steps
  - `DataProtectionPage.jsx` — data protection policy (5 sections)
- **Routes added** — all 16 new pages registered in `App.jsx` (paths: `/new-arrivals`, `/clearance`, `/exclusives`, `/sneakers`, `/sport`, `/luxury`, `/bags`, `/beauty`, `/help`, `/faq`, `/terms-and-conditions`, `/gift-voucher`, `/student`, `/privacy`, `/returns`, `/data-protection`)
- **Build** — `vite build` passes with 0 errors (1.13s, 92 modules)

### Constraints
- Zero CSS files modified
- All product listing pages follow WomenPage.jsx pattern (API-driven with loading/error/empty states)
- All static pages use Spartoo CSS class names (`#parent`, `.panier_title`, `.info_livraison`, `.panier_contenu`, `.blocLevel*`, `.h*level`)

### Key files created this session
- `client/src/pages/NewArrivalsPage.jsx`
- `client/src/pages/ClearancePage.jsx`
- `client/src/pages/ExclusivesPage.jsx`
- `client/src/pages/SneakersPage.jsx`
- `client/src/pages/SportPage.jsx`
- `client/src/pages/LuxuryPage.jsx`
- `client/src/pages/BagsPage.jsx`
- `client/src/pages/BeautyPage.jsx`
- `client/src/pages/HelpPage.jsx`
- `client/src/pages/FAQPage.jsx`
- `client/src/pages/TermsPage.jsx`
- `client/src/pages/GiftVoucherPage.jsx`
- `client/src/pages/StudentPage.jsx`
- `client/src/pages/PrivacyPolicyPage.jsx`
- `client/src/pages/ReturnsPage.jsx`
- `client/src/pages/DataProtectionPage.jsx`
- `client/src/App.jsx` — 16 new routes added
- `server/src/services/products.service.js` — `onSale` filter added

## Pixel reference

`references/snapshot/` contains the original Spartoo HTML/CSS/JS. Match class names, DOM nesting, and styling precisely. Do not redesign or add CSS.
