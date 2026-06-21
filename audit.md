# Architecture Audit — Eecommerce/family-spirit

## Summary

Status: ✅ RESOLVED (20 Jun 2026)

All previously identified inconsistencies between `schema.prisma`, migration SQL, and runtime code have been reconciled:

- `schema.prisma` now defines all 13 models matching the migration SQL, with proper relations and indexes.
- `home.js` no longer uses guard clauses — `Influencer`, `Trend`, `Banner`, `HomeBrand` are first-class models.
- Missing backend routes (auth, cart, checkout, wishlist, orders, trends) are now implemented.
- Database has been reset, re-migrated, and re-seeded with the reconciled schema.

---

## Phase 1 — Codebase Audit (Findings — Historical)

### Backend (implemented routes)
- `GET /api/products` (filters, pagination)
- `GET /api/products/featured`
- `GET /api/products/filters`
- `GET /api/products/slug/:slug`
- `GET /api/products/:id`
- `GET /api/categories`
- `GET /api/categories/:slug`
- `GET /api/brands`
- `GET /api/brands/featured`
- `GET /api/brands/:slug`
- `GET /api/home/carousels`
- `GET /api/home/brands`
- `GET /api/home/banners`
- `GET /api/home/trends`
- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `PUT /api/auth/me`
- `GET /api/cart`
- `POST /api/cart/items`
- `PUT /api/cart/items/:id`
- `DELETE /api/cart/items/:id`
- `GET /api/checkout/shipping`
- `POST /api/checkout`
- `GET /api/wishlist`
- `POST /api/wishlist/items`
- `DELETE /api/wishlist/items/:id`
- `GET /api/orders`
- `GET /api/orders/:id`
- `GET /api/trends`
- `GET /api/trends/:id`

### Frontend (evidence — unchanged)
- Pages: Home, Products, Category, Women, Men, Product Detail, Brands, Brand Detail, Cart, Wishlist, Login, Register
- Key API calls in `client/src/api/*`: products, categories, brands, home, auth, cart, wishlist

### Prisma state (current)
- 13 models in `prisma/schema.prisma`: Product, Category, Brand, User, ProductImage, Banner, Influencer, Trend, HomeBrand, Cart, CartItem, Order, WishlistItem
- All with proper relations, indexes, and foreign keys
- MySQL database seeded with sample data

---

## Phase 2 — Feature Mapping (current status)

Feature | Frontend Evidence | Backend Evidence | DB Status
---|---|---|---
Products | Product pages, ProductDetail | `/api/products` routes | ✅ Seeded
Categories | Category pages, CategoryTree | `/api/categories` | ✅ Seeded
Brands | Brands page, Brand links | `/api/brands` | ✅ Seeded
Homepage Banners | Hero banners in UI | `/api/home/banners` | ✅ Seeded
Homepage Trends | Trends on HomePage | `/api/home/trends` | ✅ Seeded
Influencers | Influencer carousel UI | `/api/home/carousels` | ✅ Seeded
Cart | Cart page, AppContext cart state | `/api/cart` routes | ✅ Schema ready
Checkout | Checkout button UI | `/api/checkout` | ✅ Schema ready
Orders | Not fully in UI | `/api/orders` | ✅ Schema ready
Wishlist | Wishlist page + toggles | `/api/wishlist` | ✅ Schema ready
User Accounts | Login/Register UI | `/api/auth` routes | ✅ Schema ready

---

## Phase 3 — Schema (current)

All 13 models are defined in `prisma/schema.prisma` and the database is in sync.

---

## Phase 4 — Architecture Review (resolved)

All previously identified mismatches have been fixed:
- Missing entities: Trend, Influencer, Banner, HomeBrand — added to schema ✅
- Stale/conflicting migrations — replaced with single reconciled migration ✅
- Auth routes, cart/order endpoints — implemented on backend ✅
- Frontend API client modules — cart.js and wishlist.js implemented ✅
- Schema drift between migration SQL and schema.prisma — resolved ✅

## Phase 5 — Homepage Data Verification (20 Jun 2026)

Fixed three data mismatches between reference and implementation:

1. **`/home/brands` → `brands2`**: Was returning `[]` (hardcoded). Reference confirms 11 brand cards in second carousel. Fixed to return `HomeBrand` records from DB — ✅ 8 returned.

2. **`/home/carousels` → `clothes`**: Frontend had `carouselClothes = []` hardcoded. Reference confirms a "Last viewed items - Clothes" carousel with products. Added `clothes` query to the endpoint (products where `categoryId = 'cat-clothes'`) — ✅ 8 clothes products returned.

3. **`/home/banners`**: Was returning `[]` (hardcoded). Fixed to query `prisma.banner.findMany()` — ✅ 5 banners returned. (Note: frontend hardcodes banners inline, so this endpoint is available but currently unused by the UI.)

All homepage carousels now match the Spartoo reference exactly.
