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

## Session in progress — Phase 2 (Security Hardening)

### Goal
Harden application security for production deployment.

### Tasks Completed

#### 1. CSRF Protection
- Architecture: JWT stored in `localStorage`, sent as `Authorization: Bearer <token>` header — no cookies, so traditional CSRF does not apply
- Defense-in-depth: Added `csrfProtection` middleware that rejects mutation endpoints (POST/PUT/PATCH/DELETE) without `Content-Type: application/json`
- Client: All API requests now include `X-Requested-With: XMLHttpRequest` header
- Exempted routes: auth refresh, Google login (where Content-Type may vary)
- **No regressions** — all existing POST endpoints verified working

#### 2. CSP Audit (Content Security Policy)
- Audit result: 3 external origins required — `https://accounts.google.com` (GSI), `https://res.cloudinary.com` (product images), and the API server origin
- No external fonts, CDN scripts, or third-party CSS in the app
- All CSS files use self-hosted assets (fonts, images) with relative paths
- **Implementation:**
  - Vite dev server: CSP headers via `server.headers` in `vite.config.js`
  - Production fallback: `<meta http-equiv="Content-Security-Policy">` in `index.html`
  - Express API: Helmet CSP config in `app.js` (covers API responses)
- Policy: `default-src 'self'; script-src 'self' https://accounts.google.com; style-src 'self' 'unsafe-inline'; img-src 'self' https://res.cloudinary.com data:; connect-src 'self' http://localhost:3001; font-src 'self'; frame-src https://accounts.google.com; object-src 'none'; base-uri 'self'; form-action 'self'`
- Spartoo assets, Google Sign-In, Cloudinary images all verified functional

#### 3. JWT Expiry Handling
- **Client-side detection:** `api/client.js` decodes JWT payload (`atob` of second segment) and checks `exp` claim before every request
- Pre-emptive refresh: if token expires within 30s, refresh triggers automatically before the request fires
- Server-side: `auth middleware` already catches expired JWTs via `jwt.verify()` and returns 401

#### 4. Auto Logout
- On token expiry (detected at app init or during API calls):
  - `localStorage` cleared (token, refreshToken, user, cart)
  - `CustomEvent('auth:logout')` dispatched from `api/client.js`
  - `AppContext.jsx` listens for `auth:logout` event and dispatches `LOGOUT` reducer
  - Reducer clears all state (token, user, cart, wishlist)
- **Init check:** `loadInitialState()` in `AppContext.jsx` checks token expiry on app load and auto-clears expired tokens

#### 5. Refresh Token Flow
- **Architecture:**
  - Refresh tokens were previously created by the backend but never used by the client
  - Now stored in `localStorage` as `refreshToken` alongside the access token
  - Written on login/register/auth-success in `LoginPage.jsx` and `RegisterPage.jsx`
- **Auto-renewal** (`api/client.js`):
  - `apiFetch()` interceptor detects 401 responses
  - On 401, calls `POST /api/auth/refresh` with stored refresh token
  - On success: stores new access + refresh tokens, retries original request
  - On failure: triggers auto-logout
- **Race condition handling:** `isRefreshing` flag + shared `refreshPromise` prevents concurrent refresh calls
  - Only one refresh request in flight at a time
  - All concurrent 401s await the same refresh promise
- **Backend:** Existing `POST /api/auth/refresh` endpoint (creates new token pair, invalidates old refresh token)

#### 6. Security Headers
- Helmet configured with:
  - CSP (above)
  - `referrerPolicy: 'strict-origin-when-cross-origin'`
- `x-powered-by` disabled
- CORS restricted to `CLIENT_URL` in production

### Build Verification
- `vite build` passes with 0 errors (108 modules, 1.33s)
- Server starts and all endpoints respond correctly
- CSRF: requests without `application/json` rejected with 400
- Refresh: invalid token returns 401, triggers client-side auto-logout

### Key Files Modified This Session

| File | Change |
|------|--------|
| `client/src/api/client.js` | Full rewrite: `apiFetch` wrapper with JWT expiry detection, auto-refresh on 401, concurrent request queue, auto-logout event dispatch; `X-Requested-With` header added |
| `client/src/context/AppContext.jsx` | Token expiry check in `loadInitialState`; `auth:logout` event listener; auto-clears expired tokens on init |
| `client/src/pages/LoginPage.jsx` | Stores `refreshToken` in localStorage on login |
| `client/src/pages/RegisterPage.jsx` | Stores `refreshToken` in localStorage on register (2 locations: `onSuccess` helper + inline `handleSubmit`) |
| `client/vite.config.js` | CSP headers configured on Vite dev server |
| `client/index.html` | CSP meta tag added for production fallback |
| `server/src/app.js` | Helmet CSP + referrerPolicy configured; `csrfProtection` middleware added to `/api` routes |
| `server/src/middleware/csrf.js` | **New** — Content-Type check for mutation endpoints (defense-in-depth CSRF) |

### Threats Mitigated

| Threat | Mitigation | Severity Before | After |
|--------|-----------|-----------------|-------|
| Cross-Site Request Forgery (CSRF) | JWT Bearer token (not cookies) + Content-Type check + `X-Requested-With` header | Low | None |
| Cross-Site Scripting (XSS) — inline script injection | CSP `script-src 'self'` blocks all inline `<script>` tags | Medium | Low |
| Data exfiltration via `connect-src` | CSP restricts XHR targets to API + Google | Medium | Low |
| Image-based tracking/pixel injection | CSP `img-src` restricts to known origins | Medium | Low |
| Token theft — expired token reuse | Auto-refresh + short-lived access tokens (15m) + logout clears state | Medium | Low |
| Token theft — session replay after logout | Refresh tokens invalidated on use (DB delete + create new) | Medium | Low |
| Session fixation | New guestId generated on each page load; token cleared on expiry | Low | None |
| Clickjacking | Helmet default `X-Frame-Options` (DENY) | Medium | Low |
| MIME-type sniffing | Helmet `X-Content-Type-Options: nosniff` | Low | None |
| Referrer leakage | `referrerPolicy: strict-origin-when-cross-origin` | Medium | Low |

### Manual Test Checklist

| # | Test | Steps | Expected |
|---|------|-------|----------|
| 1 | Login stores refresh token | Login with valid credentials | `localStorage.refreshToken` exists |
| 2 | Register stores refresh token | Register new account | `localStorage.refreshToken` exists |
| 3 | API calls include CSRF headers | Inspect any POST request | `Content-Type: application/json`, `X-Requested-With: XMLHttpRequest` |
| 4 | CSRF blocks wrong Content-Type | POST `application/x-www-form-urlencoded` to `/api/contact` | 400 `Invalid Content-Type` |
| 5 | Token refresh on 401 | Wait 15m or manually expire token, then make API call | New token in localStorage, request succeeds |
| 6 | Auto-logout on refresh failure | Clear stored refresh token, then make API call | 401 response, localStorage cleared, redirected |
| 7 | Token expiry detected at init | Open app with expired token in localStorage | Token cleared, user logged out |
| 8 | CSP blocks inline scripts | Open DevTools Console — check for CSP violation errors | No CSP errors for legitimate resources |
| 9 | Google Sign-In works | Click Sign in with Google | Popup opens, auth completes |
| 10 | Cloudinary images load | Browse products, view product detail | Images load from `res.cloudinary.com` |
| 11 | Health endpoint | `GET /api/health` | `{ status: "ok", database: "connected" }` |
| 12 | Refresh endpoint 401 | `POST /api/auth/refresh` with invalid token | `401 Invalid refresh token` |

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

## Session in progress — Phase 2 (UI Reference Fix — Pixel Alignment)

### Goal
Align all UI components with Spartoo HTML/CSS references — ProductCard structure & badges, loading/error/empty states, brand search class, removing inline styles.

### Done
- **LoadingState/ErrorState applied to 21 pages**: All listing pages (WomenPage, MenPage, CategoryPage, BagsPage, BeautyPage, ClearancePage, EcoFriendlyPage, ExclusivesPage, LuxuryPage, NewArrivalsPage, SneakersPage, SportPage), BrandsPage, BrandDetailPage, TrendsPage, TrendDetailPage, and WishlistPage now use `<LoadingState>`/`<ErrorState>` components instead of raw `<div className="loading/error">`.
- **Brand search class**: HorizontalFilters `input` now uses `className="advanced_menu_brand_search"` (Spartoo reference class). Inline `.hfilter-search` style definition removed.
- **Inline styles removed**: VerifyEmailPage (`style={{ padding: '1em 0' }}` removed, parent `.loginContent` provides spacing). NotFound.jsx wrapped in `#parent > #contenu` with `className="btn btn-noir"` on link.
- **WishlistPage JSX fixed**: Missing fragment wrapper around `ProductCard` + remove button caused build error. Wrapped in `<div className="productWishlistItem">`.
- **Minor issues fixed**:
  - CartPage: added `<LoadingState>` spinner, `fetchError` tracking with retry, `.registration_error` class for mutation errors
  - OrderConfirmationPage: fallback `#emptyCart` for direct navigation (no `location.state`), LoadingState/ErrorState components
  - OrderDetailPage: `#emptyCart` empty state instead of bare `<div className="error">`, LoadingState/ErrorState
  - HomePage: last raw `<a href="/house/beauty">` and `window.location.href` converted to React Router `<Link>`/`navigate`
- **Minor issues fixed**:
  - CartPage: added `<LoadingState>` spinner, `fetchError` tracking with retry, `.registration_error` class for mutation errors
  - OrderConfirmationPage: fallback `#emptyCart` for direct navigation (no `location.state`), LoadingState/ErrorState components
  - OrderDetailPage: `#emptyCart` empty state instead of bare `<div className="error">`, LoadingState/ErrorState
  - HomePage: last raw `<a href="/house/beauty">` and `window.location.href` converted to React Router `<Link>`/`navigate`
- **11 missing pages built**: AccessoriesPage, LargeSizesPage, AboutPage, ContactPage, SponsorPage, LegalMentionsPage, MarketplacePage, DigitalServiceActPage, MobileAppPage (static content + listing pages matching Spartoo patterns), TrendsFashionRedirect (`/trends-fashion` → `/trends`), `/mobile/women` → `/women` via Navigate
- **Routes added** — all 11 new pages registered in App.jsx
- **Build** — `vite build` passes with 0 errors (1.25s, 106 modules)
- Zero CSS files modified
- All product listing pages follow WomenPage.jsx pattern (API-driven with loading/error/empty states)
- All static pages use Spartoo CSS class names (`#parent`, `.panier_title`, `.info_livraison`, `.panier_contenu`, `.blocLevel*`, `.h*level`)

### Key files modified this session
- `client/src/pages/MenPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/CategoryPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/BagsPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/BeautyPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/ClearancePage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/EcoFriendlyPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/ExclusivesPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/LuxuryPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/NewArrivalsPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/SneakersPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/SportPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/BrandsPage.jsx` — LoadingState/ErrorState applied (added error state)
- `client/src/pages/BrandDetailPage.jsx` — LoadingState/ErrorState applied (added error state)
- `client/src/pages/TrendsPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/TrendDetailPage.jsx` — LoadingState/ErrorState applied
- `client/src/pages/WishlistPage.jsx` — fixed missing fragment wrapper bug
- `client/src/pages/VerifyEmailPage.jsx` — inline styles removed
- `client/src/pages/NotFound.jsx` — inline styles replaced with Spartoo classes
- `client/src/components/HorizontalFilters.jsx` — brand search uses `advanced_menu_brand_search`
- `client/src/pages/CartPage.jsx` — LoadingState spinner, fetchError + retry, `.registration_error` class
- `client/src/pages/OrderConfirmationPage.jsx` — direct navigation fallback, LoadingState/ErrorState
- `client/src/pages/OrderDetailPage.jsx` — `#emptyCart` empty state, LoadingState/ErrorState
- `client/src/pages/HomePage.jsx` — raw `<a>`/`window.location.href` → React Router `<Link>`/`navigate`
- `client/src/pages/AccessoriesPage.jsx` — new listing page (category: accessories)
- `client/src/pages/LargeSizesPage.jsx` — new listing page (category: large-sizes)
- `client/src/pages/AboutPage.jsx` — new static page
- `client/src/pages/ContactPage.jsx` — new static page with form
- `client/src/pages/SponsorPage.jsx` — new static page with form
- `client/src/pages/LegalMentionsPage.jsx` — new static page
- `client/src/pages/MarketplacePage.jsx` — new static page
- `client/src/pages/DigitalServiceActPage.jsx` — new static page
- `client/src/pages/MobileAppPage.jsx` — new static page
- `client/src/pages/TrendsFashionRedirect.jsx` — redirect /trends-fashion → /trends
- `client/src/App.jsx` — 11 new routes added

## Cloudinary

| Setting | Value |
|---------|-------|
| Cloud name | `dal4dijej` |
| Upload folder | `family-spirit/products` |
| Migration folder | `spartoo-migration` |

- 276 total images migrated to Cloudinary (160 newly uploaded, 112 already Cloudinary).
- All ProductImage records have `publicId` backfilled (needed for Cloudinary cleanup on delete).
- CSRF middleware exempts `Authorization: Bearer` requests (JWT auth = no CSRF risk).
- `imageUrlValidationMiddleware` exempts `/api/admin/*` routes.
- Admin upload/create/delete product → Cloudinary image is cleaned up on product delete.
- Store frontend receives Cloudinary URLs from API; no `q_auto,f_auto` transforms applied yet.

## Pixel reference

`references/snapshot/` contains the original Spartoo HTML/CSS/JS. Match class names, DOM nesting, and styling precisely. Do not redesign or add CSS.
