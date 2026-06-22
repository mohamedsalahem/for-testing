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

## Phase 5 — Security & Validation Hardening

### Changes applied

| Area | File(s) | What |
|------|---------|------|
| **XSS sanitizer** | `server/src/middleware/sanitize.js` | Replaced insecure regex with `sanitize-html` (whitelist: `b,i,em,strong,a,p,br,ul,ol,li,span` only). Blocks `<script>`, `<iframe>`, `<svg>`, `<math>`, `javascript:` URIs, `data:` URIs, `on*` event handlers. Applied globally to `req.body/query/params`. |
| **Zod validation** | `server/src/middleware/validate.js` | 16 Zod schemas covering all mutation endpoints. Added `updateProfileSchema`, `requestPasswordResetSchema`, `resetPasswordSchema`, `addWishlistItemSchema`, `updateOrderStatusSchema`. String length limits: names 100, descriptions 2000, email 255. |
| **Route validation** | `routes/auth.js`, `routes/wishlist.js`, `routes/admin.js` | All mutation endpoints now pass through `validate()` middleware before reaching controller/service. |
| **AppError** | `server/src/utils/AppError.js` | Unified error class with `message`, `statusCode`/`status`, `code`. |
| **Error consistency** | All 13 service files | Every `throw Object.assign(new Error(...), {status})` replaced with `throw new AppError(...)`. Zero legacy patterns remain. |
| **Logging** | `server/src/app.js` | Request ID (`req.id`) now included in all error handler logs: `[status][req-id] message`. |
| **Request ID** | `server/src/middleware/requestId.js` | Global middleware: generates `req.id` (UUID), sets `x-request-id` response header. |
| **Security headers** | `server/src/app.js` | `app.disable('x-powered-by')`, `helmet()`, CORS restricted to `CLIENT_URL` when set. |

### Known remaining risks
- Zod schemas validate `req.body` only — `req.query` and `req.params` are not Zod-validated (GET endpoints rely on sanitization only, acceptable for read-only endpoints).
- Exception handler in controllers still uses `err.status` (works with both `AppError` and old patterns). Not migrated to `AppError` detection exclusively — backward-compatible.

### Pipeline execution mode
Server start/restart/kill operations are non-blocking. Do not wait for server output after these commands.

## Pixel reference

`references/snapshot/` contains the original Spartoo HTML/CSS/JS. Match class names, DOM nesting, and styling precisely. Do not redesign or add CSS.
