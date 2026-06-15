## 🚀 Post-Migration Update (Prisma + PostgreSQL)

### What changed (15 Jun 2026)

- **Data layer replaced:** All in-memory hardcoded arrays in `server/src/routes/home.js` and `server/src/routes/products.js` were replaced with Prisma queries against a PostgreSQL database (Aiven Cloud).
- **ORM integrated:** Prisma 7.8.0 installed with `prisma-client-js` generator and `@prisma/adapter-pg` driver.
- **11 database models created:** Product, Banner, Influencer, Trend, HomeBrand, Category, Brand, Cart, CartItem, User, Order, WishlistItem — all with proper relations and indexes.
- **Initial migration applied:** All tables, indexes, unique constraints, and foreign keys created in PostgreSQL.
- **Seed completed:** 75 records inserted across 5 tables from the original hardcoded data.
- **All endpoints verified:** 6 route handlers (4 home + 2 products) return data from PostgreSQL with identical response shapes.

### Obsolete assumptions in original plan

| Original Statement | Status |
|-------------------|--------|
| "No database — all data is hardcoded arrays in server/src/routes/*.js" | ❌ Superseded — data is now in PostgreSQL |
| "No models, no ORM" | ❌ Superseded — 11 Prisma models exist |
| "Use flat JSON files in server/src/data/ for initial development (MVP)" | ❌ Superseded — seed data lives in `prisma/seed.js` |
| "Empty directories server/src/data/ and server/src/middleware/ — do not add files" | 🟡 Data directory approach obsolete; middleware still pending |
| "Database can be added later" | ✅ Done — PostgreSQL active and seeded |

### New tasks introduced by database migration

| Task | Priority | Description |
|------|----------|-------------|
| Create `GET /api/categories` route | High | Last remaining Phase 1 task — returns category tree from DB |
| Add `GET /api/health` endpoint | Medium | DB connectivity check for production monitoring |
| Update AGENTS.md | High | Remove "no database" references, add Prisma commands |
| Replace `rejectUnauthorized: false` SSL config | Low | Download Aiven CA certificate for production-grade SSL |

---

*Original plan continues below →*

# SPARTOO ECOMMERCE — Full Architecture Plan

## 1. SNAPSHOT ANALYSIS SUMMARY

### Pages Identified

| Page | URL Pattern | Key Content |
|------|-------------|-------------|
| Home | / | Hero carousels, product carousels, brand banners, trending sections |
| Category (Women/Men/Kids) | /women.php, /men.php, /child.php | Mega menu, filtered product listing, sidebar filters |
| Subcategory | /shoes-women.php, /clothing-men.php | Product grid with filters + sort |
| Product Detail | /model-{id}.php | Images, name, brand, price, size selector, add-to-cart |
| Brand Listing | /brands.php | Alphabetical brand index (A-Z) |
| Brand Page | /birkenstock.php | Brand hero + product listing |
| New Arrivals | /new-arrivals.php | Latest products |
| Outlet/Clearance | /clearance.php | Discounted products |
| Sneakers | /sneakers.php | Sneaker-focused category |
| Sport | /shoes-sport.php | Sports gear |
| Luxury | /luxury.php | High-end designer |
| Ecofriendly | /operation-autrement.php | Sustainable products |
| Exclusives | /exclusives.php | Exclusive brands |
| Search | /search.php?keywords= | Search results |
| Cart | /shoppingbag.php | Bag summary |
| Checkout | (implied) | Address, shipping, payment |
| Account | /account | Login, orders, profile |
| Wishlist | /wishList_sp.php | Saved items |
| Help/Contact | /help.php, /faq.php | Support pages |
| Inspirations/Trends | /trends-fashion.php | Trend-based curation |

### Full Layout Structure (Homepage)

```
┌─────────────────────────────────────────────┐
│ Top Bar: CS phone | Order tracking | Returns│ Help
├─────────────────────────────────────────────┤
│ Logo (230x115) | Search bar | Account| Favs | Cart
├─────────────────────────────────────────────┤
│ Nav: New | Women | Men | Children | Brands  │
│ Eco | Sneakers | Sport | Outlet | Lux       │
│ (all with mega dropdowns on hover)          │
├─────────────────────────────────────────────┤
│ Influencer Carousel ("Fashion as seen by")  │
│ Inspirations Trend Carousel                 │
│ Full-width Hero: Bags                       │
│ Product Carousel: Shoes (Last viewed)       │
│ Full-width Hero: Dream in Green (brand)     │
│ Brand Logo Carousel                         │
│ Full-width Hero: EMINENCE                   │
│ Full-width Hero: Moony Mood                 │
│ Brand Logo Carousel                         │
│ Full-width Hero: Carlington                 │
│ Product Carousel: Clothes (Last viewed)     │
│ Split Banner: Home & Deco | Beauty          │
├─────────────────────────────────────────────┤
│ Footer: Newsletter | Survey | Sponsor       │
│ Footer: Universe links | Help | Services    │
│ Footer: Social icons | Country flags        │
└─────────────────────────────────────────────┘
```

### Design System

- Fonts: OpenSans (primary body), DMSans (headings/alternate), Inter (UI), icoSpartoo (icon font)
- Max width: 1200px container
- Primary color: #c30040 (red), #363636 (text dark), #e6e6e6 (bg light gray), #fff
- Spacing: 2em section padding, 1em buttons/cards
- Layout: Flexbox-only, no grid

### Reusable UI Components

1. Header (top bar + logo/search + options + nav with mega dropdowns)
2. Footer (services bar, 4-column links, newsletter, social, country flags)
3. Product Card (image, brand link, product name, price)
4. Product Carousel (horizontal scroll with prev/next arrows)
5. Full-width Hero Banner (background image, title, subtitle, CTA button)
6. Brand Card Carousel (brand logos in scrollable row)
7. Mega Dropdown Menu (multi-column category tree)
8. Cookie Consent Bar
9. Search Bar with autocomplete

### JavaScript Behaviors

- Lazy image loading (.lazy class, data-original attribute)
- Carousel scroll (left/right arrows via goNext/goBack)
- Mega menu on hover with lazy header load
- Search autocomplete (completeSearchEngine)
- Cookie consent management
- Push notification subscription (Firebase)
- Newsletters subscription (form validation + AJAX)
- Analytics tracking (sendEventTracker)
- Product recommendations logging

## 2. REACT COMPONENT ARCHITECTURE

### Component Hierarchy

```
App
├── Layout
│   ├── Header
│   │   ├── TopBar (phone, order tracking, returns, help)
│   │   ├── HeaderMain (logo, search, account, wishlist, cart)
│   │   │   ├── Logo
│   │   │   ├── SearchBar (with autocomplete dropdown)
│   │   │   └── HeaderOptions (account, wishlist, cart icons)
│   │   └── Navigation
│   │       ├── NavItem (each top-level link + mega dropdown)
│   │       │   └── MegaDropdown (columnar category links)
│   │       └── BrandMegaMenu (A-Z brand index)
│   ├── main children (page content via React Router)
│   └── Footer
│       ├── FooterServices (delivery, help icons)
│       ├── NewsletterSubscribe (email + gender toggle)
│       ├── FooterLinks (4-column link sections)
│       └── FooterBottom (social icons, country flags)
│
├── Pages
│   ├── HomePage
│   │   ├── InfluencerCarousel
│   │   ├── TrendCarousel
│   │   ├── HeroBanner (reusable full-width CTA)
│   │   ├── ProductCarousel (reusable horizontal scroll)
│   │   ├── BrandCarousel (reusable logo scroll)
│   │   └── SplitBanner (Home & Deco / Beauty)
│   │
│   ├── CategoryPage (women, men, children)
│   │   ├── CategorySidebar (filters)
│   │   │   ├── FilterGroup (price, size, color, brand)
│   │   │   └── ActiveFilters
│   │   ├── SortBar
│   │   ├── ProductGrid
│   │   │   └── ProductCard (image, brand, name, price)
│   │   └── Pagination
│   │
│   ├── ProductDetailPage
│   │   ├── ImageGallery
│   │   ├── ProductInfo (brand, name, price, description)
│   │   ├── SizeSelector
│   │   ├── ColorSelector
│   │   ├── AddToCartButton
│   │   └── WishlistButton
│   │
│   ├── BrandPage
│   │   ├── BrandHero
│   │   └── ProductGrid
│   │
│   ├── BrandListingPage
│   │   └── BrandAlphabetIndex
│   │
│   ├── CartPage
│   │   ├── CartItemRow
│   │   ├── CartSummary (subtotal, shipping, promo)
│   │   └── CheckoutButton
│   │
│   ├── CheckoutPage (multi-step)
│   │   ├── AddressForm
│   │   ├── ShippingSelector
│   │   └── PaymentSection
│   │
│   ├── AccountPage
│   │   ├── LoginForm
│   │   ├── RegisterForm
│   │   └── ProfileSection
│   │
│   ├── WishlistPage
│   │   └── ProductGrid
│   │
│   ├── SearchResultsPage
│   │   ├── SearchFilters
│   │   └── ProductGrid
│   │
│   ├── StaticPages (Help, FAQ, About, etc.)
│   │
│   └── TrendsPage
│       └── TrendCard (image, title, CTA)
│
└── Shared/Common
    ├── Button (btn, btn-primary, btn-dark variants)
    ├── Icon (icon font wrapper)
    ├── LoadingSpinner
    ├── ErrorMessage
    ├── EmptyState
    └── QuantitySelector
```

### State Management

- React Context for: Cart, Auth/User, Wishlist, UI (modals, toasts)
- Each context provider wraps the Layout component
- No Redux, no external state library — keeps it simple
- Server data fetched via custom hooks (useProducts, useCategories, etc.)

### API Integration Layer

- src/api/client.js — base fetch wrapper with baseURL, auth headers, error handling
- src/api/products.js — getProducts, getProduct, searchProducts
- src/api/categories.js — getCategories, getCategoryTree
- src/api/cart.js — getCart, addToCart, updateCart, removeFromCart
- src/api/auth.js — login, register, logout, getProfile
- src/api/checkout.js — createOrder, submitPayment
- src/api/brands.js — getBrands, getBrand

## 3. BACKEND API STRUCTURE (Node.js)

### API Endpoints

```
# Products
GET /api/products               # List with filters, sort, pagination
GET /api/products/:id           # Single product detail
GET /api/products/featured      # Featured/homepage products
GET /api/products/search?q=     # Search products

# Categories
GET /api/categories             # All categories (tree)
GET /api/categories/:slug       # Single category with products
GET /api/categories/:slug/filters  # Available filters for category

# Brands
GET /api/brands                 # All brands (A-Z index)
GET /api/brands/:slug           # Brand detail + products
GET /api/brands/featured        # Featured brands (homepage)

# Cart
GET /api/cart                   # Get current cart
POST /api/cart/items            # Add item to cart
PUT /api/cart/items/:id         # Update item quantity
DELETE /api/cart/items/:id      # Remove item
POST /api/cart/apply-coupon     # Apply promo code

# Checkout
POST /api/checkout              # Create order
GET /api/checkout/shipping      # Get shipping options

# Auth
POST /api/auth/register         # Create account
POST /api/auth/login            # Login
POST /api/auth/logout           # Logout
GET /api/auth/me                # Get current user
PUT /api/auth/me                # Update profile

# Wishlist
GET /api/wishlist               # Get user's wishlist
POST /api/wishlist/items        # Add to wishlist
DELETE /api/wishlist/items/:id  # Remove from wishlist

# Orders
GET /api/orders                 # User's orders
GET /api/orders/:id             # Single order detail

# Homepage
GET /api/home/hero-banners      # Homepage hero banners
GET /api/home/carousels         # Homepage carousels (products)
GET /api/home/brands            # Homepage brand highlights
GET /api/home/trends            # Trending/inspirations

# Trends/Inspirations
GET /api/trends                 # List of trend collections
GET /api/trends/:id             # Single trend with products
```

### Data Models (High-Level)

```
Product {
  id, name, brand_id, brand_name, category_id, description,
  price, images[], colors[], sizes[], is_new, is_eco, is_luxury, slug
}

Category {
  id, name, slug, parent_id, icon_class, children[], product_count
}

Brand {
  id, name, slug, logo_url, hero_image, description, is_featured
}

Cart {
  id, items[], subtotal, shipping, total, coupon_code, discount
}

CartItem {
  id, product_id, product_name, product_image, brand_name,
  size, color, quantity, unit_price
}

User {
  id, email, first_name, last_name, gender, addresses[], is_guest
}

Order {
  id, user_id, items[], subtotal, shipping, total, status,
  shipping_address, payment_method
}

Trend {
  id, title, subtitle, hero_image, products[]
}

Filter {
  type (price|size|color|brand), label, options[]
}
```

### Backend Folder Structure

```
server/
├── src/
│   ├── routes/           # Express route handlers
│   │   ├── products.js
│   │   ├── categories.js
│   │   ├── brands.js
│   │   ├── cart.js
│   │   ├── checkout.js
│   │   ├── auth.js
│   │   ├── orders.js
│   │   ├── wishlist.js
│   │   └── home.js
│   ├── middleware/       # auth, error handling, validation
│   ├── data/             # static JSON files (seed data initially)
│   └── app.js            # Express app setup
├── package.json
└── .env
```

**Key design choice:** Use flat JSON files in server/src/data/ for initial development (MVP). No database setup required. This keeps Phase 1 extremely fast. Database can be added later.

## 4. FULL-STACK ARCHITECTURE OVERVIEW

```
┌──────────────────────────────────────────────────────────┐
│                     REACT FRONTEND                       │
│                                                          │
│        react-router-dom (pages)                          │
│        Context (cart, auth, wish)                        │
│                                                          │
│        └─────── API Layer (src/api/*.js) ───────────────┘
│                        │
│                        │ fetch() / axios
└─────────────────────────┬────────────────────────────────┘
                          │ HTTP
┌─────────────────────────┴────────────────────────────────┐
│                     NODE.JS BACKEND                      │
│                                                          │
│   Express Router → Route Handlers → Data Layer           │
│                                                          │
│   ┌──────────────┐    ┌────────────────┐                │
│   │ JSON files   │    │ PostgreSQL     │                │
│   │ (Phase 1)    │    │ (Phase 2+)     │                │
│   └──────────────┘    └────────────────┘                │
│                                                          │
│   Middleware: auth (JWT), CORS, validation,              │
│              error handler                               │
└──────────────────────────────────────────────────────────┘
```

**Data flow:** React Components → custom hooks → API client functions → fetch → Express endpoints → read/write data → JSON response → React state update → re-render.

## 5. PHASE-BASED EXECUTION PLAN

### PHASE 0: Project Scaffolding

**Goal:** Empty project, no features, just tooling running

**Tasks:**

1. mkdir client server; cd client && npx create-react-app .
2. cd server && npm init && install express, cors, dotenv
3. Install React Router, install React dev dependencies
4. Set up client/src/api/client.js base fetch wrapper
5. Verify both apps start (npm start in client, node src/app.js in server)

### PHASE 1: Layout Shell + Homepage (Frontend) + Data Setup (Backend)

**Goal:** Full layout + static homepage with hardcoded data

**Frontend deliverables:** Layout shell, Header, Navigation, Footer, Homepage with all sections

**Backend deliverables:** Seed data JSON files + /api/home/* endpoints

**Components:** Layout, Header (TopBar, HeaderMain, Navigation), Footer, HomePage (HeroBanner, ProductCarousel, BrandCarousel, TrendCarousel, SplitBanner)

**Tasks:**

1. Create Layout component with Header + Footer wrapper
2. Build Header — TopBar with CS phone / order tracking / returns / help links
3. Build HeaderMain — Logo (SVG), SearchBar (static), HeaderOptions (account, wishlist, cart icons)
4. Build Navigation — top-level NavItem components; render Women subcategories as a model for all mega menus
5. Build Footer — FooterServices, NewsletterSubscribe, FooterLinks 4-column, FooterBottom
6. Build HomePage section by section:
   - InfluencerCarousel (hardcoded 8 slides)
   - TrendCarousel (hardcoded 10+ trends)
   - HeroBanner (bags image)
   - ProductCarousel (last viewed shoes — hardcoded 12 products)
   - HeroBanner (Dream in Green brand)
   - BrandCarousel (brand logos)
   - Repeat remaining hero + product sections
   - SplitBanner (Home & Deco / Beauty)
7. Backend: Create server/src/data/products.json with 50 products
8. Backend: Create server/src/data/categories.json with full category tree (Women, Men, Children hierarchy)
9. Backend: Create server/src/data/brands.json with 480+ brand entries (names+brands)
10. Backend: Build GET /api/home/banners, /api/home/carousels, /api/home/brands, /api/home/trends
11. Backend: Build GET /api/categories returning full tree
12. Wire up HomePage to consume /api/home/* endpoints

### PHASE 2: Category Pages + Product Grid + Filters

**Goal:** Browse products by category with full filtering

**Frontend:** CategoryPage, CategorySidebar, ProductGrid, ProductCard, SortBar, Pagination

**Backend:** Product + Category + Filter endpoints

**Components:** CategoryPage, CategorySidebar, FilterGroup, ActiveFilters, SortBar, ProductGrid, ProductCard, Pagination

**Tasks:**

1. Create ProductCard component (image, brand, name, price — matching snapshot style)
2. Create ProductGrid (responsive flex-wrap layout)
3. Create CategoryPage layout (sidebar left + product grid right)
4. Create CategorySidebar with FilterGroup instances: price range, size, color, brand
5. Create SortBar (dropdown: relevance, price asc/desc, newest, name)
6. Create Pagination component
7. Backend: Build GET /api/products with query params: category, minPrice, maxPrice, size, color, brand, sort, page, limit
8. Backend: Build GET /api/products/featured for homepage carousels
9. Backend: Build GET /api/categories/:slug returning category + products
10. Backend: Build GET /api/products/search?q= with text search
11. Set up React Router routes: /women, /men, /children, /women/shoes, /women/clothing, etc.

### PHASE 3: Product Detail Page + Brands

**Goal:** Full PDP with size selector + brand pages

**Frontend:** ProductDetailPage, ImageGallery, SizeSelector, BrandPage, BrandListingPage

**Backend:** Product detail + brand endpoints

**Components:** ProductDetailPage, ImageGallery, ProductInfo, SizeSelector, ColorSelector, AddToCartButton, WishlistButton, BrandPage, BrandHero, BrandListingPage, BrandAlphabetIndex

**Tasks:**

1. Create ProductDetailPage with ImageGallery (main image + thumbnails)
2. Create ProductInfo section (brand link, product name, price, description)
3. Create SizeSelector (clickable size chips with stock status)
4. Create ColorSelector (color swatches)
5. Create AddToCartButton and WishlistButton
6. Backend: Build GET /api/products/:id with full details
7. Backend: Build GET /api/brands (return all brands)
8. Backend: Build GET /api/brands/featured (homepage featured brands)
9. Backend: Build GET /api/brands/:slug (brand + products)
10. Create BrandPage (hero image + product grid)
11. Create BrandListingPage (A-Z index with brand links — matching snapshot)
12. Set up routes: /products/:slug, /brands, /brands/:slug

### PHASE 4: Cart + Checkout

**Goal:** Full purchase flow

**Frontend:** CartPage, CartItemRow, CartSummary, CheckoutPage (multi-step)

**Backend:** Cart + Order endpoints

**Components:** CartPage, CartItemRow, QuantitySelector, CartSummary, CheckoutPage, AddressForm, ShippingSelector, PaymentSection

**Tasks:**

1. Create cart Context (add, remove, update quantity, clear)
2. Create CartPage with CartItemRow for each item + CartSummary sidebar
3. Create QuantitySelector (reusable +/- control)
4. Create CheckoutPage as multi-step form: address → shipping → payment → confirm
5. Save cart to localStorage for persistence
6. Backend: Build GET /api/cart, POST /api/cart/items, PUT /api/cart/items/:id, DELETE /api/cart/items/:id
7. Backend: Build POST /api/checkout (validate cart, create order)
8. Backend: Build GET /api/orders/:id and GET /api/orders
9. Set up routes: /cart, /checkout, /order-confirmation/:id

### PHASE 5: Auth + Account + Wishlist

**Goal:** User accounts, login, registration, wishlist management

**Frontend:** LoginForm, RegisterForm, AccountPage, WishlistPage

**Backend:** Auth + User + Wishlist endpoints

**Components:** AccountPage, LoginForm, RegisterForm, ProfileSection, WishlistPage

**Tasks:**

1. Create auth Context (user state, login, logout, token management)
2. Create LoginForm (email + password)
3. Create RegisterForm (name, email, password, gender)
4. Create AccountPage (profile info, order history)
5. Create WishlistPage (product grid from user's saved items)
6. Backend: Build POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout
7. Backend: Build GET /api/auth/me, PUT /api/auth/me
8. Backend: Build GET /api/wishlist, POST /api/wishlist/items, DELETE /api/wishlist/items/:id
9. Set up routes: /account, /wishlist

### PHASE 6: Residual Pages + Polish

**Goal:** All remaining pages, edge cases, loading/empty/error states

**Frontend:** SearchResultsPage, TrendsPage, StaticPages (Help, FAQ, About)

**Backend:** Trend endpoints, search improvements

**Components:** SearchResultsPage, TrendsPage, TrendCard, static content pages

**Tasks:**

1. Create SearchResultsPage with search filters + product grid
2. Create TrendsPage with TrendCard grid
3. Backend: Build GET /api/trends and GET /api/trends/:id
4. Create static pages (Help, FAQ, Terms, About) with hardcoded content
5. Add LoadingSpinner to every page that fetches data
6. Add ErrorMessage component for API failures
7. Add EmptyState for empty search results, empty cart, empty wishlist
8. Add NotFoundPage (404)
9. Implement proper document titles per page
10. Final responsive adjustments (ensure mobile-friendly)

## 6. TASK BREAKDOWN PER PHASE

### PHASE 0 — Scaffolding (estimated: 0.5 day)

- P0.1 Initialize React app with CRA
- P0.2 Initialize Express server
- P0.3 Create API client base wrapper
- P0.4 Verify both run

### PHASE 1 — Layout + Homepage (estimated: 2 days)

- P1.1 Layout component (Header + Footer wrapper)
- P1.2 TopBar component
- P1.3 HeaderMain component (logo, search, options)
- P1.4 Navigation component with single mega dropdown (Women)
- P1.5 FooterServices + NewsletterSubscribe
- P1.6 FooterLinks 4-column
- P1.7 FooterBottom (social, flags)
- P1.8 HeroBanner component
- P1.9 ProductCarousel component
- P1.10 BrandCarousel component
- P1.11 TrendCarousel component
- P1.12 SplitBanner component
- P1.13 Assemble HomePage
- P1.14 Backend: seed data (products.json, categories.json, brands.json, trends.json)
- P1.15 Backend: home endpoints (banners, carousels, brands, trends)
- P1.16 Wire HomePage to API

### PHASE 2 — Categories + Grid + Filters (estimated: 2 days)

- P2.1 ProductCard component
- P2.2 ProductGrid component
- P2.3 SortBar component
- P2.4 FilterGroup component (price, size, color, brand)
- P2.5 ActiveFilters component
- P2.6 CategorySidebar assembly
- P2.7 CategoryPage layout
- P2.8 Pagination component
- P2.9 Backend: GET /api/products with all filters
- P2.10 Backend: GET /api/categories/:slug
- P2.11 Backend: GET /api/products/search
- P2.12 React Router setup for all category routes

### PHASE 3 — Product Detail + Brands (estimated: 1.5 days)

- P3.1 ProductDetailPage
- P3.2 ImageGallery
- P3.3 SizeSelector
- P3.4 ColorSelector
- P3.5 AddToCartButton + WishlistButton
- P3.6 BrandPage + BrandHero
- P3.7 BrandAlphabetIndex
- P3.8 BrandListingPage
- P3.9 Backend: GET /api/products/:id
- P3.10 Backend: GET /api/brands, /api/brands/:slug
- P3.11 Routes for /products/:slug, /brands

### PHASE 4 — Cart + Checkout (estimated: 2 days)

- P4.1 Cart context provider
- P4.2 CartPage + CartItemRow
- P4.3 QuantitySelector
- P4.4 CartSummary
- P4.5 CheckoutPage — address step
- P4.6 CheckoutPage — shipping step
- P4.7 CheckoutPage — payment step
- P4.8 CheckoutPage — confirmation step
- P4.9 Backend: cart endpoints
- P4.10 Backend: checkout + order endpoints
- P4.11 Routes /cart, /checkout, /order/:id

### PHASE 5 — Auth + Account + Wishlist (estimated: 1.5 days)

- P5.1 Auth context provider
- P5.2 LoginForm
- P5.3 RegisterForm
- P5.4 AccountPage (profile + order history)
- P5.5 WishlistPage
- P5.6 Backend: auth endpoints (register, login, logout, me)
- P5.7 Backend: wishlist endpoints
- P5.8 Routes /account, /wishlist

### PHASE 6 — Residual + Polish (estimated: 1 day)

- P6.1 SearchResultsPage
- P6.2 TrendsPage + TrendCard
- P6.3 Backend: trend endpoints
- P6.4 Static pages (Help, FAQ, Terms, About)
- P6.5 LoadingSpinner, ErrorMessage, EmptyState components
- P6.6 404 page
- P6.7 Document titles per route
- P6.8 Mobile/responsive CSS pass

**Total estimated effort:** ~10.5 days (sequential) — can be compressed to ~7 days with parallel frontend/backend work per phase.

---

## 📌 Updated Roadmap After Migration

### Overview

The Prisma + PostgreSQL migration is complete. The database schema already includes models for all future features (Cart, User, Order, WishlistItem, Brand, Category). This means future backend tasks only need route files — no schema design, no migrations, no data structure decisions.

### Phase 1.5 — Prisma Completion (NEW — 0.5 day)

| # | Task | Description |
|---|------|-------------|
| 1.5.1 | Create `GET /api/categories` | New `routes/categories.js` returning full category tree from DB |
| 1.5.2 | Mount categories route | Add `app.use('/api/categories', ...)` in app.js |
| 1.5.3 | Add `GET /api/health` endpoint | Simple DB connectivity check |
| 1.5.4 | Update AGENTS.md | Remove "no database", add Prisma commands |

### Phase 2 — Category Pages + Product Grid + Filters (2 days)

Prisma impact: Product table already exists. `GET /api/products` supports filtering. Need to add `minPrice`, `maxPrice`, `size`, `color` params.

| Priority | Task | Prisma Status |
|----------|------|---------------|
| P2.1 | SortBar component | ✅ Backend ready |
| P2.2 | FilterGroup component | 🟡 Needs backend: add minPrice, maxPrice, size, color params |
| P2.3 | Enhance `GET /api/products` filters | ❌ Needs code change in products.js |
| P2.4 | ActiveFilters component | Depends on P2.2 |
| P2.5 | CategorySidebar assembly | Depends on P2.2–P2.4 |
| P2.6 | CategoryPage layout | ✅ ProductGrid, ProductCard exist |
| P2.7 | Pagination component | 🟡 Needs page/limit backend support |
| P2.8 | Create `GET /api/categories/:slug` | ❌ Needs categories route (Phase 1.5) |
| P2.9 | React Router routes for categories | Depends on P2.6–P2.8 |

### Phase 3 — Product Detail + Brands (1.5 days)

Prisma impact: Product, Brand tables exist. Brands route needs creation.

| Priority | Task | Prisma Status |
|----------|------|---------------|
| P3.1 | ProductDetailPage | ✅ `GET /api/products/:id` exists |
| P3.2 | ImageGallery | ✅ Product has image/imageMobile fields |
| P3.3 | SizeSelector | 🟡 Schema has sizes field — needs seed data |
| P3.4 | ColorSelector | 🟡 Schema has colors field — needs seed data |
| P3.5 | AddToCartButton + WishlistButton | ✅ Cart + Wishlist Contexts exist |
| P3.6 | Create `GET /api/brands`, `GET /api/brands/:slug` | ❌ Needs new routes/brands.js |
| P3.7 | BrandPage + BrandListingPage | Depends on P3.6 |
| P3.8 | Routes for /products/:slug, /brands | Depends on P3.1, P3.7 |

### Phase 4 — Cart + Checkout (2 days)

Prisma impact: Cart, CartItem, Order tables already exist with full relations.

| Priority | Task | Prisma Status |
|----------|------|---------------|
| P4.1 | Cart context provider | ✅ Already exists |
| P4.2 | Cart backend routes | ❌ Schema ready — needs routes/cart.js |
| P4.3 | CartPage + CartItemRow | Depends on P4.2 |
| P4.4 | QuantitySelector + CartSummary | Depends on P4.2 |
| P4.5 | CheckoutPage (multi-step) | ❌ Schema ready — needs routes/checkout.js |
| P4.6 | Checkout backend endpoints | ❌ Order schema ready |
| P4.7 | Routes /cart, /checkout, /order/:id | Depends on P4.2–P4.6 |

### Phase 5 — Auth + Account + Wishlist (1.5 days)

Prisma impact: User, WishlistItem tables already exist.

| Priority | Task | Prisma Status |
|----------|------|---------------|
| P5.1 | Auth backend routes | ❌ User schema ready |
| P5.2 | LoginForm + RegisterForm | Depends on P5.1 |
| P5.3 | AccountPage | Depends on P5.1–P5.2 |
| P5.4 | Wishlist backend routes | ❌ WishlistItem schema ready |
| P5.5 | WishlistPage | Depends on P5.4 |
| P5.6 | Routes /account, /wishlist | Depends on P5.3, P5.5 |

### Phase 6 — Residual + Polish (1 day)

Prisma impact: Trend table already exists.

| Priority | Task | Prisma Status |
|----------|------|---------------|
| P6.1 | SearchResultsPage | 🟡 Search works on `/api/products` |
| P6.2 | TrendsPage + TrendCard | ✅ Trend data in DB, `/api/home/trends` exists |
| P6.3 | Add `GET /api/trends/:id` | ❌ Needs new route |
| P6.4 | Static pages (Help, FAQ, Terms, About) | N/A — hardcoded content |
| P6.5 | Shared components (Loading, Error, Empty) | N/A — reusable UI |
| P6.6 | 404 page + document titles + responsive CSS | N/A — polish |

### Key insight after Prisma migration

The database schema already models all 11 entities needed for the full application. This means:
- **No further schema changes** are required for Phases 2–6
- **No additional migrations** are needed for cart, checkout, auth, or wishlist
- **Backend route files** are the only missing piece for each feature
- **Frontend pages + components** remain the primary work

Total estimated effort after migration: ~8.5 days (reduced from original ~10.5 due to schema being pre-built).
