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

## Pixel reference

`references/snapshot/` contains the original Spartoo HTML/CSS/JS. Match class names, DOM nesting, and styling precisely. Do not redesign or add CSS.
