# Architecture Consistency Checklist

Status: ✅ **ALL ISSUES RESOLVED** (20 Jun 2026)

## Previously identified issues

### Missing models — ✅ Added to `schema.prisma`
- Influencer, Trend, Banner, HomeBrand, Cart, CartItem, Order, WishlistItem — all added with proper relations.

### Missing product fields — ✅ Schema aligned
- `slug`, `isVisible`, `color`, `size` — all present on `Product` model.

### Missing API routes — ✅ Implemented
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/me`
- `GET /api/cart`, `POST /api/cart/items`, `PUT /api/cart/items/:id`, `DELETE /api/cart/items/:id`
- `POST /api/checkout`, `GET /api/checkout/shipping`
- `GET /api/wishlist`, `POST /api/wishlist/items`, `DELETE /api/wishlist/items/:id`
- `GET /api/orders`, `GET /api/orders/:id`
- `GET /api/trends`, `GET /api/trends/:id`

### Schema drift — ✅ Resolved
- Migration SQL was reconciled with `schema.prisma` — new initial migration created and applied.
- `home.js` guard clauses removed — all models exist in generated Prisma client.

### Frontend API modules — ✅ Implemented
- `client/src/api/cart.js` — all cart API functions
- `client/src/api/wishlist.js` — all wishlist API functions

## Homepage carousel verification (20 Jun 2026)

| Section | Reference | Data Source | Status |
|---|---|---|---|
| Influencer carousel "Fashion as seen by" | 8 influencers | `GET /home/carousels` → `influencers` | ✅ 8 returned |
| Trend carousel "Inspirations" | 10+ trends | `GET /home/carousels` → `trends` | ✅ 10 returned |
| Hero banner "Bags" | Hardcoded in component | Inline JSX | ✅ Matches reference |
| Product carousel "Shoes" | 10 products | `GET /home/carousels` → `products` | ✅ 10 returned |
| Hero banner "Dream in Green" | Hardcoded in component | Inline JSX | ✅ Matches reference |
| Brand carousel 1 "Latest Brands" | Brand logos | `GET /home/brands` → `brands` | ✅ 18 returned |
| Hero banner "EMINENCE" | Hardcoded in component | Inline JSX | ✅ Matches reference |
| Hero banner "Moony Mood" | Hardcoded in component | Inline JSX | ✅ Matches reference |
| Brand carousel 2 "Latest Brands" | Brand logos (HomeBrand) | `GET /home/brands` → `brands2` (was `[]`, now fixed) | ✅ 8 returned |
| Hero banner "Carlington" | Hardcoded in component | Inline JSX | ✅ Matches reference |
| Product carousel "Clothes" | Clothes products | `GET /home/carousels` → `clothes` (was empty, now fixed) | ✅ 8 returned |
| Split banner "Home & Deco / Beauty" | Hardcoded in component | Inline JSX | ✅ Matches reference |
| Banners API endpoint | Seeded banners | `GET /home/banners` (was `[]`, now fixed) | ✅ 5 returned |

### Remaining non-blocking items
- API base URL still hardcoded in `client/src/api/client.js` — make configurable via `VITE_API_BASE_URL` when needed.
- Auth is tokenless (uses `x-user-id` header) — add JWT/token auth when moving to production.
- Cart/Wishlist/Login pages still use local AppContext state — not yet wired to new backend routes.
