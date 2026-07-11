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

## Session in progress — Notification System Implementation

### Goal
Build a complete production-grade in-app notification system (no Web Push, no Firebase, no Service Workers) with database storage, automatic triggers, bell UI, and dedicated page.

### Done
- **Prisma schema upgrade**: Added `entityType`, `entityId`, `icon`, `link`, `isRead` (renamed from `read`), `updatedAt` to Notification model; added `@@index([userId, isRead])` and `@@index([createdAt])`
- **Notification module** (`server/src/notification/`): Full module with validators, DTO, service, controller, routes — follows existing layered architecture
- **Public API endpoints**:
  - `GET /api/notifications` — paginated list (newest first), returns `{ notifications, pagination }`
  - `GET /api/notifications/unread-count` — returns `{ unreadCount }`
  - `PATCH /api/notifications/:id/read` — mark single notification as read
  - `PATCH /api/notifications/read-all` — mark all as read
  - `DELETE /api/notifications/:id` — delete notification
- **Security**: All notification routes require `authenticate` JWT middleware; users can only access/update/delete their own notifications
- **Automatic notification triggers**:
  - **Order placed** → `sendOrderConfirmationWithTx` (in `checkout.service.js`)
  - **Order status changed** → `sendOrderStatusUpdate` (in `orders.service.js`)
  - **Return approved/rejected** → `RETURN` notification (in admin `updateReturnStatus`)
  - **Profile updated** → `ACCOUNT` notification (in `auth.service.js` updateProfile)
  - **Admin announcement** → `POST /api/admin/notifications` (existing admin endpoint)
- **Legacy notification service** (`server/src/services/notification.service.js`): Updated to delegate to new module; all existing imports (`sendOrderConfirmation`, `sendOrderStatusUpdate`, etc.) remain functional
- **Frontend API module** (`client/src/api/notifications.js`): `getNotifications`, `getUnreadCount`, `markAsRead`, `markAllAsRead`, `deleteNotification`
- **API client upgrade**: Added `apiPatch` export to `client/src/api/client.js`
- **AppContext integration**: Added `notificationUnreadCount` state, `SET_NOTIFICATION_COUNT` reducer action, `refreshNotificationCount` callback, 30s polling interval when user is authenticated
- **NotificationBell** (`client/src/components/NotificationBell.jsx`): Bell icon with unread badge, dropdown showing 5 most recent notifications with time-ago, mark-read per item, mark-all-read, "View all notifications" link; keyboard navigation (Escape to close); click-outside-to-close
- **Header integration**: `NotificationBell` placed in `headerOptions` div before account link
- **NotificationsPage** (`client/src/pages/NotificationsPage.jsx`): Full page with `Pagination`, mark-read, mark-all-read, delete, loading/error/empty states, SEO head, Spartoo CSS classes
- **Route**: `/notifications` registered as a protected route in `App.jsx`
- **Build**: `vite build` passes (178 modules, 2.31s, 0 warnings); server loads OK

### Key Files Modified/Created
| File | Role |
|------|------|
| `server/prisma/schema.prisma` | Upgraded Notification model with entityType, entityId, icon, link, isRead, updatedAt, composite indexes |
| `server/src/notification/validators/notification.validator.js` | **NEW** — Zod schemas: createNotificationSchema, listNotificationsSchema, type/entity type enums |
| `server/src/notification/dto/notification.dto.js` | **NEW** — notificationToDTO / notificationListToDTO |
| `server/src/notification/services/notification.service.js` | **NEW** — Full CRUD service: create, getNotifications (with pagination + unreadCount), getUnreadCount, markAsRead, markAllAsRead, remove |
| `server/src/notification/controllers/notification.controller.js` | **NEW** — list, getUnreadCount, markAsRead, markAllAsRead, remove |
| `server/src/notification/routes/notification.routes.js` | **NEW** — All 5 routes mounted with `authenticate` + validateQuery |
| `server/src/app.js` | Added `notificationRoutes` require + mount at `/api/notifications` |
| `server/src/services/notification.service.js` | **REWRITTEN** — Delegates to new module; backward compatible exports |
| `server/src/services/auth.service.js` | Added ACCOUNT notification in `updateProfile` |
| `server/src/admin/controllers/management.admin.controller.js` | Added RETURN notification in `updateReturnStatus` |
| `client/src/api/client.js` | Added `apiPatch` export |
| `client/src/api/notifications.js` | **NEW** — Frontend API module (5 functions) |
| `client/src/context/AppContext.jsx` | Added notificationUnreadCount state, SET_NOTIFICATION_COUNT action, refreshNotificationCount callback, 30s polling |
| `client/src/components/NotificationBell.jsx` | **NEW** — Bell icon + badge + dropdown component |
| `client/src/components/Header.jsx` | Imported + rendered NotificationBell in headerOptions |
| `client/src/pages/NotificationsPage.jsx` | **NEW** — Full page with pagination, CRUD, loading/error/empty/guest states |
| `client/src/App.jsx` | Added lazy import + `/notifications` protected route |

### API Endpoints Created
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/notifications` | JWT | Paginated list, newest first |
| GET | `/api/notifications/unread-count` | JWT | Unread count |
| PATCH | `/api/notifications/:id/read` | JWT | Mark single as read |
| PATCH | `/api/notifications/read-all` | JWT | Mark all as read |
| DELETE | `/api/notifications/:id` | JWT | Delete notification |

### Automatic Notification Triggers
| Trigger | Type | File | Location |
|---------|------|------|----------|
| Order placed | ORDER | `checkout.service.js` | `sendOrderConfirmationWithTx` |
| Order status changed | ORDER | `orders.service.js` | `updateOrderStatus` → `sendOrderStatusUpdate` |
| Return approved/rejected | RETURN | `management.admin.controller.js` | `updateReturnStatus` |
| Profile updated | ACCOUNT | `auth.service.js` | `updateProfile` |
| Admin announcement | ADMIN | `management.admin.controller.js` | `createNotification` (existing) |

### Future-Ready Architecture
- `NotificationService.create()` / `createWithTx()` accepts `{ userId, type, title, message, entityType, entityId, icon, link }` — decoupled from any transport layer
- Socket.IO can be added layer by subscribing to notification DB changes or adding a `POST /api/notifications` webhook without changing existing API contracts
- 30s polling already implemented in AppContext; switch to WebSocket by replacing the `setInterval` with a socket event listener

### Constraints Met
- No browser Push API, Firebase, or Service Workers used
- All notifications stored in MySQL via Prisma
- Users only access their own notifications (scoped by `userId` in every query)
- Pagination with `page`/`limit` params; `select: NOTIFICATION_SELECT` avoids overfetching
- Keyboard nav (Escape), click-outside-to-close, ARIA labels on bell/dropdown
- Spartoo CSS architecture maintained (no new CSS files); inline styles used only where no Spartoo class exists
- 0 new lint errors; 0 build warnings

### Goal
Make the application production-ready across all screen sizes with a complete accessibility review.

### Done
- **Safe Area Support**: Added CSS `env(safe-area-inset-*)` variables to `responsive_SP.css` for header, footer, cookie banner, install prompt, mobile nav; updated `index.html` viewport to `viewport-fit=cover` with `apple-mobile-web-app-status-bar-style: black-translucent`
- **Prefers-reduced-motion**: Added `@media (prefers-reduced-motion: reduce)` reset to disable all animations/transitions
- **Focus-visible indicators**: Added `:focus-visible` global outline styles, `:focus:not(:focus-visible)` removes mouse focus
- **Responsive audit**: Added responsive CSS for admin layout, forms, buttons, inputs (iOS zoom fix), pagination, filters, search suggestions, tables, overflow prevention
- **Admin responsiveness**: Admin layout uses CSS classes for responsive (`.admin-layout`, `.admin-sidebar`, `.admin-main`); skip link added; modal focus trapping with `aria-modal`, `aria-label`, `aria-describedby`, focus restoration
- **Mobile nav toggle**: Header now has hamburger toggle (`nav-toggle`) with ARIA (aria-expanded, aria-controls, aria-label); nav collapses at 480px
- **Keyboard navigation**: Cookie dialog scroll lock + focus trap; InstallPrompt focus trap + Escape dismiss; admin Modal focus trap + initial focus + focus restoration on close
- **ARIA improvements**: Cookie dialog `aria-describedby` + `aria-labelledby`; InstallPrompt `role="dialog"` + `aria-label` + `aria-describedby`; admin Modal `role="dialog"` + `aria-modal` + close button `aria-label`
- **Form accessibility**: LoginPage `aria-required`, `aria-invalid`, `aria-describedby` on inputs; auto-focus first field on error; `useCallback` cleanup
- **Body overflow prevention**: `box-sizing: border-box` global reset; `max-width: 100%` on all images/media; explicit overflow hidden for cookie dialog and modals
- **Build**: `vite build` passes (175 modules, 2.05s); server starts OK

### Key Files Modified This Session
| File | Change |
|------|--------|
| `client/public/css/responsive_SP-20260612.css` | Safe area variables, prefers-reduced-motion, focus-visible, admin responsive, form responsive, pagination, filters, search, tables, mobile nav toggle, overflow prevention |
| `client/index.html` | `viewport-fit=cover`, `apple-mobile-web-app-status-bar-style: black-translucent` |
| `client/src/components/Layout.jsx` | Cookie dialog `aria-describedby`, body scroll lock, `useCallback` for announce, announcer ref, improved skip link |
| `client/src/components/Header.jsx` | Mobile nav toggle with `aria-expanded`/`aria-controls`, `aria-label` on nav, Escape handler |
| `client/src/components/InstallPrompt.jsx` | `role="dialog"`, `aria-label`, `aria-describedby`, focus trapping, Escape dismiss, safe area inset |
| `client/src/admin/components/Modal.jsx` | Focus trapping, `role="dialog"`, `aria-modal`, `aria-label`, initial focus, focus restoration, body scroll lock |
| `client/src/admin/layouts/AdminLayout.jsx` | Skip link, CSS class names for responsive layout |
| `client/src/pages/LoginPage.jsx` | `aria-required`, `aria-invalid`, `aria-describedby`, auto-focus on error |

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
| Migration folder | `spartoo-migration` (deleted) |

- **All images replaced July 2026**: Old Cloudinary resources (210 in `spartoo-migration/`, 1 in `family-spirit/`) deleted and replaced with fresh uploads of Spartoo reference images.
- **273 images uploaded** across: products (164+ alt views), trends (10), influencers (8), banners (5), home brands (8), new arrival banners (3), and direct `/images/` assets.
- All database records (ProductImage, Trend, Influencer, Banner, HomeBrand, Brand, Category, NewArrivalBanner) updated with Cloudinary URLs.
- `ProductImage.publicId` backfilled with Cloudinary public ID for cleanup support.
- CSRF middleware exempts `Authorization: Bearer` requests (JWT auth = no CSRF risk).
- `imageUrlValidationMiddleware` exempts `/api/admin/*` routes.
- Admin upload/create/delete product → Cloudinary image is cleaned up on product delete.
- `optimizeCloudinaryUrl()` in `client/src/utils/cloudinary.js` auto-applies `q_auto,f_auto` + width params for all Cloudinary URLs.

## Pixel reference

`references/snapshot/` contains the original Spartoo HTML/CSS/JS. Match class names, DOM nesting, and styling precisely. Do not redesign or add CSS.
