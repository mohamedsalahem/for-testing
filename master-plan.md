# Master Plan - Family Spirit (Spartoo Clone)

---

## Executive Summary

This document is the single source of truth for rebuilding family-spirit, a React + Express e-commerce application modeled after spartoo.net. The reference implementation lives at ../references/www.spartoo.net/ (scraped PHP/HTML pages) and ../references/refernce/ (saved browser snapshots of key pages).

The current project is a partially-built skeleton that needs significant expansion. This plan defines every remaining task to reach feature parity with the reference.

---

## Current Progress

### What Exists (Working)

| Feature | Status | Notes |
|---------|--------|-------|
| Vite + React 19 SPA scaffolding | Complete | React Router, Context, API client |
| Express 5 + Prisma server | Complete | 13 models, 3 migrations, MySQL |
| Homepage carousels | Complete | Influencers, Trends, Products, Brands, Banners from API |
| Header structure | Partial | Hardcoded Spartoo URLs, no dynamic data |
| Footer structure | Partial | Hardcoded links, static content |
| Product listing (Women/Men) | Partial | Basic grid, filters, pagination exist |
| Product detail page | Partial | Basic layout, no image gallery, no size/color selector |
| Login/Register forms | Partial | Frontend pages exist, SHA256 auth, no JWT |
| Cart (local state) | Partial | Uses AppContext, not persisted to backend |
| Wishlist (local state) | Partial | Uses AppContext, not persisted to backend |
| Brands listing page | Partial | Basic layout, no A-Z navigation |
| Category page (generic) | Partial | Single component for all categories |
| Backend API routes | Partial | All routes defined, some not wired |
| Responsive CSS | Partial | 230 lines of fixes, many breakpoints broken |
| Cloudinary image migration | Complete | 94 DB images migrated |
| Image validation middleware | Complete | Blocks external image URLs |
| Prisma schema | Complete | 13 models covering all business entities |

### What Is Missing

| Feature | Status | Notes |
|---------|--------|-------|
| Mega-menu dropdowns | Missing | Navigation links exist but no mega-menu layout |
| Children pages (Baby, Children, Teens) | Missing | Only generic CategoryPage exists |
| New Arrivals page | Missing | No route, no component |
| Clearance/Outlet page | Missing | No route, no component |
| Luxury department | Missing | No route, no component |
| Sport department | Missing | No route, no component |
| Sneakers page | Missing | No route, no component |
| Exclusives page | Missing | No route, no component |
| Bags landing page | Missing | No route, no component |
| Search + autocomplete | Missing | No search results page |
| Order tracking | Missing | No route, no component |
| Help/FAQ page | Missing | No route, no component |
| Gift card page | Missing | No route, no component |
| About/legal pages | Missing | No routes |
| Newsletter backend | Missing | Frontend form exists, no backend |
| JWT authentication | Missing | SHA256 with no salt, no JWT tokens |
| Checkout flow | Missing | Cart wired to backend, no checkout UI |
| Order management | Missing | Backend exists, no frontend |
| Guest user UUID | Missing | All guests share same guest ID |
| Product image gallery | Missing | No thumbnails, no zoom, no swipe |
| Size/color selector | Missing | No size grid popup, no color selection |
| Brand A-Z navigation | Missing | Only basic list, no letter-based nav |
| Real product images | Missing | SVG placeholders in DB |
| Push notifications | Missing | Firebase config referenced in Header |
| Cookie consent | Missing | LocalStorage key exists, no banner |
| Tests | Missing | None exist |

---

## Reference Analysis

### Site Architecture

The reference is a PHP-based e-commerce site with these page types:

| Pattern | Example | Description |
|---------|---------|-------------|
| index.php | Homepage | Hero banners, carousels, product grids |
| women.php / men.php | Gender landing | Product listing with filters |
| fashion-women.php | Womens listing | Paginated product grid (144 pages) |
| model-XXXX.php | Product detail | Single product page |
| brands.php | Brand listing | A-Z directory, 479 brands, top 100 |
| brand-XYZ.php | Brand page | Single brand with products |
| shoppingbag.php | Cart | Two-column: items + summary |
| wishList_sp.php | Wishlist | Grid of saved items |
| search.php | Search results | Product grid + keyword highlighting |
| securelogin.php | Sign in/up | Google sign-in + email form |
| account | Account | Dashboard, orders, addresses |
| new-arrivals*.php | New arrivals | Filters for new-in products |
| clearance*.php | Outlet | Discounted products |
| luxury*.php | Luxury | Premium brands/products |
| shoes-sport*.php | Sport | Athletic categories |
| sneakers*.php | Sneakers | Sneaker-specific listing |
| trends-fashion.php | Trends | Inspiration cards |
| exclusives.php | Exclusives | Brand spotlight |
| service_cadeau.php | Gift card | Gift card purchase |

### URL Parameter System

- Gender codes: f (female/women), h (male/men), K (children)
- Category patterns: st-{genderCode}-{categoryId}-0
  - 10217 = Women, 10218 = Men, 10568 = Womens bags, 10617 = Womens clothes
  - 10641 = Luxury, 2 = Sport, 32 = Baby, 33 = Children, 34 = Teens, 520 = Ecofriendly
- Sort: classement=NEW_PRODUCTS, classement=PRICE_ASC
- Pagination: fashion-women-page{N}.php

### Reusable UI Components

| Component | Description |
|-----------|-------------|
| Header + Top Line | Phone, order tracking, returns, help |
| Logo | SVG + link to home |
| Search bar | Input with autocomplete, search suggestions |
| Header options | Account, wishlist, cart with count badge |
| Mega-menu | 7+ tabs with multi-column dropdown |
| Product card | Image, brand, name, price, colors, sizes |
| Product grid | Responsive grid with lazy images |
| Sort bar | Dropdown: Relevance, Price asc/desc, New |
| Left filters | Size, brand, color, price range |
| Pagination | Page numbers, prev/next |
| Size grid popup | Modal overlay with all sizes |
| Breadcrumb | Category path |
| Footer columns | Universe, Help, Services, Spartoo |
| Newsletter form | Email + gender radio + submit |
| Social links | Facebook, Twitter, Instagram |
| Payment icons | Visa, Mastercard, PayPal, etc |
| Country flags | 20+ country flags with links |
| Brand A-Z nav | Letter tabs, brand list per letter |
| Cookie banner | Accept/Refuse overlay |
| Push notification bell | Subscribe prompt |
| Cart item row | Image, name, size, quantity, price |
| Cart summary | Subtotal, shipping, promo, total |

### Layout Structure

- div#parent
  - header#header
    - .topLine (services bar)
    - .header_top with .logo, .searchContainer, .headerOptions
  - nav#nav
    - ul#onglets (mega-menu tabs)
  - div#contenu (page content)
  - footer#footer
    - .newsletter, .blocks_footer, social, brands, flags, copyright
  - div#popup_alert_parent

---

## Architecture

### Current Stack

- Frontend: Vite + React 19 (ESM) + React Router 7 + Context API
- Backend: Express 5 (CommonJS) + Prisma 7.8 + MySQL (Aiven Cloud)
- Images: Cloudinary
- Auth: SHA256 (no salt, no JWT, x-user-id header)

### Target Stack Additions

- Auth: bcrypt + JWT (access + refresh tokens)
- Push: Firebase Cloud Messaging
- Cache: In-memory or lru-cache

### Route Map (Target)

| Path | Page Component | Data Source |
|------|---------------|-------------|
| / | HomePage | GET /api/home/carousels, /home/brands, /home/banners |
| /women | WomenPage | GET /api/products?gender=women |
| /men | MenPage | GET /api/products?gender=men |
| /children | ChildrenPage | GET /api/products?gender=children |
| /baby | InfantPage | GET /api/products?gender=baby |
| /teens | TeensPage | GET /api/products?gender=teens |
| /new-arrivals | NewArrivalsPage | GET /api/products?sort=newest |
| /clearance | ClearancePage | GET /api/products?onSale=true |
| /luxury | LuxuryPage | GET /api/products?category=luxury |
| /sport | SportPage | GET /api/products?category=sport |
| /sneakers | SneakersPage | GET /api/products?category=sneakers |
| /exclusives | ExclusivesPage | GET /api/products?isExclusive=true |
| /bags | BagsPage | GET /api/products?category=bags |
| /clothing | ClothingPage | GET /api/products?category=clothing |
| /products | ProductsPage | GET /api/products?all=true |
| /:gender/:subcategory | CategoryPage | GET /api/products?gender=X&category=Y |
| /products/:slug | ProductDetailPage | GET /api/products/slug/:slug |
| /brands | BrandsPage | GET /api/brands |
| /brands/:slug | BrandDetailPage | GET /api/brands/:slug |
| /search | SearchPage | GET /api/products/search?q=... |
| /cart | CartPage | GET /api/cart |
| /wishlist | WishlistPage | GET /api/wishlist |
| /checkout | CheckoutPage | POST /api/checkout |
| /orders | OrdersPage | GET /api/orders |
| /orders/:id | OrderDetailPage | GET /api/orders/:id |
| /login | LoginPage | POST /api/auth/login |
| /register | RegisterPage | POST /api/auth/register |
| /account | AccountPage | GET /api/auth/me |
| /gift-card | GiftCardPage | Static / backend |
| /help | HelpPage | Static content |
| /faq | FAQPage | Static content |
| /terms | TermsPage | Static content |
| /privacy | PrivacyPage | Static content |

---

## Database

### Current Schema (13 models)

| Model | Key Fields | Relations |
|-------|-----------|-----------|
| Product | id, name, slug, description, price, compareAtPrice, gender, brandId, categoryId | Brand, Category, ProductImage, CartItem, OrderItem, WishlistItem |
| Category | id, name, slug, imageUrl, parentId, iconClass | parent, children, Product |
| Brand | id, name, slug, logoUrl, isFeatured, heroImage | Product |
| ProductImage | id, url, alt, sortOrder, productId | Product |
| User | id, email, firstName, lastName, password, isGuest, address | Cart, Order, WishlistItem |
| Banner | id, image, imageMobile, title, subtitle, buttonText, link, sortOrder | -- |
| Influencer | id, image, username, brand, link, hasVideo | -- |
| Trend | id, title, subtitle, image | -- |
| HomeBrand | id, name, image, link, groupName, sortOrder | -- |
| Cart | id, userId, subtotal, shipping, total | User, CartItem |
| CartItem | id, cartId, productId, productName, quantity, unitPrice | Cart, Product |
| Order | id, userId, subtotal, total, status, shippingAddress | User, OrderItem |
| OrderItem | id, orderId, productId, productName, quantity, unitPrice | Order, Product |
| WishlistItem | id, userId, productId | User, Product |

### Required Schema Additions

| Model | Fields | Purpose |
|-------|--------|---------|
| Newsletter | id, email (unique), gender, createdAt, isActive | Newsletter subscriptions |
| GiftCard | id, code (unique), amount, balance, userId, expiresAt | Gift card management |
| Address | id, userId, label, firstName, lastName, line1, city, state, zip, country, isDefault | Separate address model |
| Review | id, productId, userId, rating (1-5), title, body, createdAt | Product reviews |
| Page | id, slug (unique), title, content, metaDescription, isVisible | CMS static pages |
| Coupon | id, code (unique), discountPercent, maxUsages, expiresAt | Promo code system |

---

## Backend

### Current State

| Module | Status | Notes |
|--------|--------|-------|
| Auth (SHA256) | Partial | No JWT, no bcrypt, x-user-id header |
| Products | Complete | Service, controller, route, DTO |
| Categories | Complete | Service, controller, route |
| Brands | Complete | Service, controller, route |
| Cart | Complete | Service, controller, route |
| Wishlist | Complete | Service, controller, route |
| Orders | Complete | Service, controller, route |
| Checkout | Complete | Service, controller, route |
| Trends | Complete | Service, controller, route |
| Home | Complete | Inline in routes/home.js |
| Image validation | Complete | Middleware |

---

## Frontend

### Current File Structure

client/src/
  App.jsx, main.jsx
  api/
    auth.js, brands.js, cart.js, categories.js, client.js
    home.js, products.js, wishlist.js
  components/
    ActiveFilters.jsx, AdvancedFilters.jsx, CategoryTree.jsx
    Footer.jsx, Header.jsx, HorizontalFilters.jsx
    Layout.jsx, LazyImage.jsx, Pagination.jsx
    ProductCard.jsx, ProductGrid.jsx, SortBar.jsx
  context/
    AppContext.jsx
  hooks/
    index.js, useCarousel.js
  pages/
    BrandDetailPage.jsx, BrandsPage.jsx, CartPage.jsx
    CategoryPage.jsx, HomePage.jsx, LoginPage.jsx
    MenPage.jsx, ProductDetailPage.jsx, ProductsPage.jsx
    RegisterPage.jsx, WishlistPage.jsx, WomenPage.jsx

---

## Execution Phases

## Phase 1 - Foundation and Authentication (Critical)

## Phase 1 - Foundation and Authentication (Critical)

Estimated effort: 60 hours

P1.1 Replace SHA256 password hashing with bcrypt (backend auth service)
P1.2 Implement JWT token generation (access + refresh tokens) in auth service
P1.3 Add verifyToken middleware for route protection
P1.4 Add verifyAdmin middleware for admin routes
P1.5 Update login endpoint to return JWT tokens
P1.6 Update register endpoint to hash with bcrypt and return JWT
P1.7 Add token refresh endpoint
P1.8 Add logout endpoint (token invalidation)
P1.9 Add GET /api/auth/me endpoint (return current user from JWT)
P1.10 Generate guest UUID on first visit (store in localStorage)
P1.11 Update API client to send Authorization header instead of x-user-id
P1.12 Update API client to handle guest UUID as fallback when no JWT
P1.13 Rewire CartPage to use backend API (GET /api/cart, POST /api/cart)
P1.14 Fix cart API method - change POST /api/cart/items/:id to PUT for quantity updates
P1.15 Fix cart API method - change POST /api/cart/items/:id to DELETE for removal
P1.16 Rewire WishlistPage to use backend API
P1.17 Fix wishlist API method - change POST /api/wishlist to DELETE for removal
P1.18 Fix register field mapping: surname->lastName, firstname->firstName
P1.19 Fix footer flag image path: /images/flags_alt/ -> /images/flags/
P1.20 Add shipping address fields to register form
P1.21 Add login form validation and error display
P1.22 Add register form validation and error display
P1.23 Store JWT in httpOnly cookie (or localStorage with refresh)
P1.24 Add auth context to manage login/logout state globally
P1.25 Update Header to show user name when logged in
P1.26 Add protected route wrapper component
P1.27 Add redirect to login for protected pages
P1.28 Migrate existing users from SHA256 to bcrypt on login (graceful upgrade)
P1.29 Add test user seed script with bcrypt passwords
P1.30 Verify full auth flow: register -> login -> access protected route -> refresh -> logout

## Phase 2 - Feature Parity (Large)

Estimated effort: 200 hours

P2.1 Build dynamic mega-menu component with 7+ tab columns
P2.2 Populate mega-menu from categories API
P2.3 Add hover/flyout behavior to mega-menu
P2.4 Add responsive mobile hamburger menu
P2.5 Add top service bar (phone, order tracking, returns, help links)
P2.6 Add search bar with autocomplete suggestions
P2.7 Build NewArrivalsPage with sort/filter
P2.8 Build ClearancePage with discount highlighting
P2.9 Build LuxuryPage with premium styling
P2.10 Build SportPage with category sub-nav
P2.11 Build SneakersPage with brand filters
P2.12 Build ExclusivesPage with brand spotlight cards
P2.13 Build BagsPage with category sub-nav
P2.14 Build ClothingPage with size/color filters
P2.15 Build InfantPage (Baby) product listing
P2.16 Build ChildrenPage product listing
P2.17 Build TeensPage product listing
P2.18 Add routes for all new gender/department pages
P2.19 Add breadcrumb navigation component
P2.20 Add paginated breadcrumb with category path
P2.21 Build SearchPage with product results
P2.22 Add search input with debounced autocomplete
P2.23 Add highlight matching terms in search results
P2.24 Build CheckoutPage with multi-step form
P2.25 Add shipping address form step
P2.26 Add payment method step (placeholder for now)
P2.27 Add order review step
P2.28 Add order confirmation page
P2.29 Build OrdersPage (order history)
P2.30 Build OrderDetailPage with items and status
P2.31 Build AccountPage with dashboard overview
P2.32 Add account order history section
P2.33 Add account address management (CRUD)
P2.34 Add account profile edit
P2.35 Build ProductDetailPage image gallery (thumbnails + zoom)
P2.36 Add image swipe on mobile
P2.37 Add size selector with grid popup modal
P2.38 Add color selector swatches
P2.39 Add quantity selector on product detail
P2.40 Add add-to-cart with confirmation toast
P2.41 Add add-to-wishlist button on product card and detail
P2.42 Build ProductCard component with hover effects
P2.43 Add lazy loading to product images
P2.44 Add color swatches to product card
P2.45 Add size availability indicators to product card
P2.46 Build SortBar with all sort modes (relevance, price asc/desc, newest)
P2.47 Build filter panel with size, brand, color, price range
P2.48 Build ActiveFilters display with remove buttons
P2.49 Build AdvancedFilters component (multi-select)
P2.50 Build horizontal filter bar (mobile-friendly)
P2.51 Add URL-based filter state (shareable filter URLs)
P2.52 Add mobile filter drawer/slide-over
P2.53 Build BrandDetailPage with product grid
P2.54 Build BrandsPage A-Z navigation header
P2.55 Add brand count per letter display
P2.56 Add top brands (featured) section
P2.57 Add brand card with logo and product count
P2.58 Add brand hero image section
P2.59 Add newsletter subscription form in footer
P2.60 Add newsletter backend endpoint (POST /api/newsletter)
P2.61 Add Newsletter model to Prisma schema
P2.62 Add GiftCard model to Prisma schema
P2.63 Add Address model to Prisma schema
P2.64 Add Review model to Prisma schema
P2.65 Add Page model to Prisma schema
P2.66 Add Coupon model to Prisma schema
P2.67 Run Prisma migration for new models
P2.68 Build GiftCardPage with purchase form
P2.69 Build static info pages (Help, FAQ, Terms, Privacy, About, Returns)
P2.70 Add Page model backend CRUD (for CMS pages)
P2.71 Build cookie consent banner with accept/refuse
P2.72 Add push notification bell component (Firebase)
P2.73 Add Firebase Cloud Messaging service worker
P2.74 Add push notification permission prompt
P2.75 Add cart count badge in header
P2.76 Add wishlist count badge in header
P2.77 Add mini-cart dropdown on header cart icon hover
P2.78 Add mini-wishlist dropdown on header wishlist icon hover
P2.79 Build size grid popup modal component
P2.80 Add social sharing buttons on product detail
P2.81 Add recently viewed products section
P2.82 Add related products section on product detail
P2.83 Add product reviews section with star rating
P2.84 Add review submission form
P2.85 Add review ratings display (average + count)
P2.86 Add trend cards with images and links
P2.87 Add influencer section with video indicators
P2.88 Add loading skeletons for all data-driven pages
P2.89 Add empty state illustrations for cart, wishlist, orders
P2.90 Add error state components with retry buttons
P2.91 Add 404 page
P2.92 Add 500 error page
P2.93 Add page title / meta tags for all pages
P2.94 Add SEO meta descriptions for product pages
P2.95 Add structured data (JSON-LD) for products
P2.96 Add sitemap.xml generation route
P2.97 Add robots.txt route
P2.98 Add gender/department landing pages with hero banners
P2.99 Build reusable product grid with infinite scroll option
P2.100 Add color/image variants to Product model and display

## Phase 3 - Production Polish

Estimated effort: 60 hours

P3.1 Add Cloudinary image transformations (responsive srcset, webp)
P3.2 Add image placeholder blur-up technique
P3.3 Add connection pooling to Prisma
P3.4 Add rate limiting to all API routes
P3.5 Add request logging middleware
P3.6 Add helmet.js security headers
P3.7 Add CORS configuration for production
P3.8 Add input sanitization middleware
P3.9 Add SQL injection prevention (parameterized queries via Prisma)
P3.10 Add XSS prevention (output encoding)
P3.11 Add CSRF protection
P3.12 Add environment variable validation on startup
P3.13 Add API error handling middleware (consistent error responses)
P3.14 Add API validation middleware (request body validation)
P3.15 Add pagination to all list endpoints
P3.16 Add sorting to product list endpoint (price, name, newest)
P3.17 Add filtering to product list endpoint (size, color, brand, price)
P3.18 Add full-text search endpoint
P3.19 Add coupon validation endpoint
P3.20 Add shipping cost calculation endpoint
P3.21 Add tax calculation endpoint
P3.22 Add order status email notifications (placeholder/console)
P3.23 Add wishlist share functionality
P3.24 Add responsive header (mobile <768px, tablet <1024px)
P3.25 Add responsive footer (stack columns on mobile)
P3.26 Add responsive product grid (2 cols mobile, 3 tablet, 4 desktop)
P3.27 Add responsive filters (slide-over on mobile)
P3.28 Add responsive cart page (stack on mobile)
P3.29 Add responsive checkout (single column on mobile)
P3.30 Add responsive mega-menu (accordion on mobile)
P3.31 Add touch/swipe support for carousels on mobile
P3.32 Add keyboard navigation for accessibility
P3.33 Add focus management for modals and dropdowns
P3.34 Add ARIA labels to interactive elements
P3.35 Add skip-to-content link
P3.36 Add color contrast audit and fixes
P3.37 Add font size audit (minimum 16px for readability)
P3.38 Add touch target audit (minimum 44px for interactive elements)
P3.39 Add page load performance optimization (code splitting)
P3.40 Add lazy loading for below-fold content
P3.41 Add preload for critical assets (fonts, hero images)
P3.42 Add bundle size optimization (tree-shaking verification)
P3.43 Add analytics integration (cookie-consent gated)
P3.44 Add Google Sign-In integration
P3.45 Add Facebook Sign-In integration
P3.46 Add error tracking integration (Sentry-style)
P3.47 Add performance monitoring (Web Vitals)
P3.48 Add shopping bag persistence across devices (server-side cart)
P3.49 Add wishlist persistence across devices
P3.50 Add SEO-friendly URLs for all pages
P3.51 Add canonical URL tags
P3.52 Add Open Graph tags for social sharing
P3.53 Add Twitter Card tags
P3.54 Add pagination with SEO-friendly prev/next link tags
P3.55 Add 301 redirects for old/legacy URL patterns

## Phase 4 - Quality Assurance

Estimated effort: 30 hours

P4.1 Set up Vitest for unit testing
P4.2 Write unit tests for auth service (bcrypt, JWT, token refresh)
P4.3 Write unit tests for product service (CRUD, filtering, search)
P4.4 Write unit tests for cart service (add, update, remove, merge)
P4.5 Write unit tests for wishlist service (add, remove)
P4.6 Write unit tests for order service (create, status update)
P4.7 Write unit tests for coupon/checkout service
P4.8 Set up React Testing Library for component tests
P4.9 Write component tests for ProductCard
P4.10 Write component tests for Header (auth state, cart count)
P4.11 Write component tests for Footer (newsletter form)
P4.12 Write component tests for CartPage (empty, with items)
P4.13 Write component tests for LoginPage (validation, submit)
P4.14 Write component tests for ProductGrid (loading, empty, error)
P4.15 Write component tests for MegaMenu (hover, mobile)
P4.16 Write component tests for search bar (autocomplete)
P4.17 Set up Playwright or Cypress for E2E tests
P4.18 Write E2E test: user registration and login flow
P4.19 Write E2E test: browse products, add to cart, checkout
P4.20 Write E2E test: search for product, filter results
P4.21 Write E2E test: add to wishlist, view wishlist
P4.22 Write E2E test: guest user cart persists after login
P4.23 Write E2E test: mobile responsive layout
P4.24 Write E2E test: accessibility keyboard navigation
P4.25 Write E2E test: cookie consent banner flow
P4.26 Set up Docker Compose for local development
P4.27 Create Dockerfile for frontend (Nginx)
P4.28 Create Dockerfile for backend (Node)
P4.29 Create Docker Compose with MySQL, backend, frontend
P4.30 Add health check endpoints
P4.31 Add CI/CD configuration (GitHub Actions)
P4.32 Add linting configuration (ESLint + Prettier)
P4.33 Add pre-commit hooks (lint-staged)
P4.34 Add performance budget test (Lighthouse CI)
P4.35 Create seed script with realistic product data
P4.36 Create demo user account for testing

---

## Master Checklist

| Task | Phase | Effort (hrs) | Status |
|------|-------|-------------|--------|
| P1.1 Replace SHA256 password hashing with bcrypt (backend auth service) | 1 | 2 | Pending |
| P1.2 Implement JWT token generation (access + refresh tokens) in auth service | 1 | 2 | Pending |
| P1.3 Add verifyToken middleware for route protection | 1 | 1 | Pending |
| P1.4 Add verifyAdmin middleware for admin routes | 1 | 1 | Pending |
| P1.5 Update login endpoint to return JWT tokens | 1 | 1 | Pending |
| P1.6 Update register endpoint to hash with bcrypt and return JWT | 1 | 1 | Pending |
| P1.7 Add token refresh endpoint | 1 | 1 | Pending |
| P1.8 Add logout endpoint (token invalidation) | 1 | 1 | Pending |
| P1.9 Add GET /api/auth/me endpoint (return current user from JWT) | 1 | 1 | Pending |
| P1.10 Generate guest UUID on first visit (store in localStorage) | 1 | 1 | Pending |
| P1.11 Update API client to send Authorization header instead of x-user-id | 1 | 1 | Pending |
| P1.12 Update API client to handle guest UUID as fallback when no JWT | 1 | 2 | Pending |
| P1.13 Rewire CartPage to use backend API (GET /api/cart, POST /api/cart) | 1 | 3 | Pending |
| P1.14 Fix cart API method - change POST /api/cart/items/:id to PUT for quantity updates | 1 | 1 | Pending |
| P1.15 Fix cart API method - change POST /api/cart/items/:id to DELETE for removal | 1 | 1 | Pending |
| P1.16 Rewire WishlistPage to use backend API | 1 | 3 | Pending |
| P1.17 Fix wishlist API method - change POST /api/wishlist to DELETE for removal | 1 | 1 | Pending |
| P1.18 Fix register field mapping: surname->lastName, firstname->firstName | 1 | 1 | Pending |
| P1.19 Fix footer flag image path: /images/flags_alt/ -> /images/flags/ | 1 | 1 | Pending |
| P1.20 Add shipping address fields to register form | 1 | 1 | Pending |
| P1.21 Add login form validation and error display | 1 | 1 | Pending |
| P1.22 Add register form validation and error display | 1 | 2 | Pending |
| P1.23 Store JWT in httpOnly cookie (or localStorage with refresh) | 1 | 2 | Pending |
| P1.24 Add auth context to manage login/logout state globally | 1 | 1 | Pending |
| P1.25 Update Header to show user name when logged in | 1 | 1 | Pending |
| P1.26 Add protected route wrapper component | 1 | 1 | Pending |
| P1.27 Add redirect to login for protected pages | 1 | 1 | Pending |
| P1.28 Migrate existing users from SHA256 to bcrypt on login (graceful upgrade) | 1 | 2 | Pending |
| P1.29 Add test user seed script with bcrypt passwords | 1 | 2 | Pending |
| P1.30 Verify full auth flow: register -> login -> access protected route -> refresh -> logout | 1 | 1 | Pending |
| P2.1 Build dynamic mega-menu component with 7+ tab columns | 2 | 8 | Pending |
| P2.2 Populate mega-menu from categories API | 2 | 2 | Pending |
| P2.3 Add hover/flyout behavior to mega-menu | 2 | 2 | Pending |
| P2.4 Add responsive mobile hamburger menu | 2 | 4 | Pending |
| P2.5 Add top service bar (phone, order tracking, returns, help links) | 2 | 2 | Pending |
| P2.6 Add search bar with autocomplete suggestions | 2 | 3 | Pending |
| P2.7 Build NewArrivalsPage with sort/filter | 2 | 3 | Pending |
| P2.8 Build ClearancePage with discount highlighting | 2 | 3 | Pending |
| P2.9 Build LuxuryPage with premium styling | 2 | 3 | Pending |
| P2.10 Build SportPage with category sub-nav | 2 | 3 | Pending |
| P2.11 Build SneakersPage with brand filters | 2 | 3 | Pending |
| P2.12 Build ExclusivesPage with brand spotlight cards | 2 | 3 | Pending |
| P2.13 Build BagsPage with category sub-nav | 2 | 3 | Pending |
| P2.14 Build ClothingPage with size/color filters | 2 | 3 | Pending |
| P2.15 Build InfantPage (Baby) product listing | 2 | 3 | Pending |
| P2.16 Build ChildrenPage product listing | 2 | 3 | Pending |
| P2.17 Build TeensPage product listing | 2 | 3 | Pending |
| P2.18 Add routes for all new gender/department pages | 2 | 2 | Pending |
| P2.19 Add breadcrumb navigation component | 2 | 2 | Pending |
| P2.20 Add paginated breadcrumb with category path | 2 | 3 | Pending |
| P2.21 Build SearchPage with product results | 2 | 2 | Pending |
| P2.22 Add search input with debounced autocomplete | 2 | 3 | Pending |
| P2.23 Add highlight matching terms in search results | 2 | 3 | Pending |
| P2.24 Build CheckoutPage with multi-step form | 2 | 6 | Pending |
| P2.25 Add shipping address form step | 2 | 2 | Pending |
| P2.26 Add payment method step (placeholder for now) | 2 | 2 | Pending |
| P2.27 Add order review step | 2 | 2 | Pending |
| P2.28 Add order confirmation page | 2 | 2 | Pending |
| P2.29 Build OrdersPage (order history) | 2 | 3 | Pending |
| P2.30 Build OrderDetailPage with items and status | 2 | 3 | Pending |
| P2.31 Build AccountPage with dashboard overview | 2 | 3 | Pending |
| P2.32 Add account order history section | 2 | 3 | Pending |
| P2.33 Add account address management (CRUD) | 2 | 3 | Pending |
| P2.34 Add account profile edit | 2 | 2 | Pending |
| P2.35 Build ProductDetailPage image gallery (thumbnails + zoom) | 2 | 6 | Pending |
| P2.36 Add image swipe on mobile | 2 | 2 | Pending |
| P2.37 Add size selector with grid popup modal | 2 | 4 | Pending |
| P2.38 Add color selector swatches | 2 | 2 | Pending |
| P2.39 Add quantity selector on product detail | 2 | 1 | Pending |
| P2.40 Add add-to-cart with confirmation toast | 2 | 2 | Pending |
| P2.41 Add add-to-wishlist button on product card and detail | 2 | 2 | Pending |
| P2.42 Build ProductCard component with hover effects | 2 | 4 | Pending |
| P2.43 Add lazy loading to product images | 2 | 2 | Pending |
| P2.44 Add color swatches to product card | 2 | 2 | Pending |
| P2.45 Add size availability indicators to product card | 2 | 2 | Pending |
| P2.46 Build SortBar with all sort modes (relevance, price asc/desc, newest) | 2 | 3 | Pending |
| P2.47 Build filter panel with size, brand, color, price range | 2 | 4 | Pending |
| P2.48 Build ActiveFilters display with remove buttons | 2 | 2 | Pending |
| P2.49 Build AdvancedFilters component (multi-select) | 2 | 3 | Pending |
| P2.50 Build horizontal filter bar (mobile-friendly) | 2 | 3 | Pending |
| P2.51 Add URL-based filter state (shareable filter URLs) | 2 | 2 | Pending |
| P2.52 Add mobile filter drawer/slide-over | 2 | 2 | Pending |
| P2.53 Build BrandDetailPage with product grid | 2 | 3 | Pending |
| P2.54 Build BrandsPage A-Z navigation header | 2 | 2 | Pending |
| P2.55 Add brand count per letter display | 2 | 2 | Pending |
| P2.56 Add top brands (featured) section | 2 | 2 | Pending |
| P2.57 Add brand card with logo and product count | 2 | 2 | Pending |
| P2.58 Add brand hero image section | 2 | 2 | Pending |
| P2.59 Add newsletter subscription form in footer | 2 | 2 | Pending |
| P2.60 Add newsletter backend endpoint (POST /api/newsletter) | 2 | 2 | Pending |
| P2.61 Add Newsletter model to Prisma schema | 2 | 1 | Pending |
| P2.62 Add GiftCard model to Prisma schema | 2 | 1 | Pending |
| P2.63 Add Address model to Prisma schema | 2 | 1 | Pending |
| P2.64 Add Review model to Prisma schema | 2 | 1 | Pending |
| P2.65 Add Page model to Prisma schema | 2 | 1 | Pending |
| P2.66 Add Coupon model to Prisma schema | 2 | 1 | Pending |
| P2.67 Run Prisma migration for new models | 2 | 2 | Pending |
| P2.68 Build GiftCardPage with purchase form | 2 | 3 | Pending |
| P2.69 Build static info pages (Help, FAQ, Terms, Privacy, About, Returns) | 2 | 3 | Pending |
| P2.70 Add Page model backend CRUD (for CMS pages) | 2 | 1 | Pending |
| P2.71 Build cookie consent banner with accept/refuse | 2 | 2 | Pending |
| P2.72 Add push notification bell component (Firebase) | 2 | 3 | Pending |
| P2.73 Add Firebase Cloud Messaging service worker | 2 | 3 | Pending |
| P2.74 Add push notification permission prompt | 2 | 2 | Pending |
| P2.75 Add cart count badge in header | 2 | 1 | Pending |
| P2.76 Add wishlist count badge in header | 2 | 1 | Pending |
| P2.77 Add mini-cart dropdown on header cart icon hover | 2 | 1 | Pending |
| P2.78 Add mini-wishlist dropdown on header wishlist icon hover | 2 | 2 | Pending |
| P2.79 Build size grid popup modal component | 2 | 2 | Pending |
| P2.80 Add social sharing buttons on product detail | 2 | 2 | Pending |
| P2.81 Add recently viewed products section | 2 | 2 | Pending |
| P2.82 Add related products section on product detail | 2 | 2 | Pending |
| P2.83 Add product reviews section with star rating | 2 | 2 | Pending |
| P2.84 Add review submission form | 2 | 2 | Pending |
| P2.85 Add review ratings display (average + count) | 2 | 2 | Pending |
| P2.86 Add trend cards with images and links | 2 | 2 | Pending |
| P2.87 Add influencer section with video indicators | 2 | 2 | Pending |
| P2.88 Add loading skeletons for all data-driven pages | 2 | 2 | Pending |
| P2.89 Add empty state illustrations for cart, wishlist, orders | 2 | 2 | Pending |
| P2.90 Add error state components with retry buttons | 2 | 2 | Pending |
| P2.91 Add 404 page | 2 | 2 | Pending |
| P2.92 Add 500 error page | 2 | 1 | Pending |
| P2.93 Add page title / meta tags for all pages | 2 | 1 | Pending |
| P2.94 Add SEO meta descriptions for product pages | 2 | 1 | Pending |
| P2.95 Add structured data (JSON-LD) for products | 2 | 2 | Pending |
| P2.96 Add sitemap.xml generation route | 2 | 2 | Pending |
| P2.97 Add robots.txt route | 2 | 2 | Pending |
| P2.98 Add gender/department landing pages with hero banners | 2 | 1 | Pending |
| P2.99 Build reusable product grid with infinite scroll option | 2 | 3 | Pending |
| P2.100 Add color/image variants to Product model and display | 2 | 3 | Pending |
| P3.1 Add Cloudinary image transformations (responsive srcset, webp) | 3 | 2 | Pending |
| P3.2 Add image placeholder blur-up technique | 3 | 3 | Pending |
| P3.3 Add connection pooling to Prisma | 3 | 2 | Pending |
| P3.4 Add rate limiting to all API routes | 3 | 1 | Pending |
| P3.5 Add request logging middleware | 3 | 1 | Pending |
| P3.6 Add helmet.js security headers | 3 | 1 | Pending |
| P3.7 Add CORS configuration for production | 3 | 1 | Pending |
| P3.8 Add input sanitization middleware | 3 | 1 | Pending |
| P3.9 Add SQL injection prevention (parameterized queries via Prisma) | 3 | 1 | Pending |
| P3.10 Add XSS prevention (output encoding) | 3 | 1 | Pending |
| P3.11 Add CSRF protection | 3 | 1 | Pending |
| P3.12 Add environment variable validation on startup | 3 | 1 | Pending |
| P3.13 Add API error handling middleware (consistent error responses) | 3 | 1 | Pending |
| P3.14 Add API validation middleware (request body validation) | 3 | 2 | Pending |
| P3.15 Add pagination to all list endpoints | 3 | 2 | Pending |
| P3.16 Add sorting to product list endpoint (price, name, newest) | 3 | 2 | Pending |
| P3.17 Add filtering to product list endpoint (size, color, brand, price) | 3 | 2 | Pending |
| P3.18 Add full-text search endpoint | 3 | 3 | Pending |
| P3.19 Add coupon validation endpoint | 3 | 3 | Pending |
| P3.20 Add shipping cost calculation endpoint | 3 | 1 | Pending |
| P3.21 Add tax calculation endpoint | 3 | 1 | Pending |
| P3.22 Add order status email notifications (placeholder/console) | 3 | 1 | Pending |
| P3.23 Add wishlist share functionality | 3 | 2 | Pending |
| P3.24 Add responsive header (mobile <768px, tablet <1024px) | 3 | 1 | Pending |
| P3.25 Add responsive footer (stack columns on mobile) | 3 | 3 | Pending |
| P3.26 Add responsive product grid (2 cols mobile, 3 tablet, 4 desktop) | 3 | 2 | Pending |
| P3.27 Add responsive filters (slide-over on mobile) | 3 | 2 | Pending |
| P3.28 Add responsive cart page (stack on mobile) | 3 | 2 | Pending |
| P3.29 Add responsive checkout (single column on mobile) | 3 | 3 | Pending |
| P3.30 Add responsive mega-menu (accordion on mobile) | 3 | 2 | Pending |
| P3.31 Add touch/swipe support for carousels on mobile | 3 | 3 | Pending |
| P3.32 Add keyboard navigation for accessibility | 3 | 2 | Pending |
| P3.33 Add focus management for modals and dropdowns | 3 | 1 | Pending |
| P3.34 Add ARIA labels to interactive elements | 3 | 2 | Pending |
| P3.35 Add skip-to-content link | 3 | 1 | Pending |
| P3.36 Add color contrast audit and fixes | 3 | 1 | Pending |
| P3.37 Add font size audit (minimum 16px for readability) | 3 | 3 | Pending |
| P3.38 Add touch target audit (minimum 44px for interactive elements) | 3 | 2 | Pending |
| P3.39 Add page load performance optimization (code splitting) | 3 | 2 | Pending |
| P3.40 Add lazy loading for below-fold content | 3 | 3 | Pending |
| P3.41 Add preload for critical assets (fonts, hero images) | 3 | 2 | Pending |
| P3.42 Add bundle size optimization (tree-shaking verification) | 3 | 2 | Pending |
| P3.43 Add analytics integration (cookie-consent gated) | 3 | 2 | Pending |
| P3.44 Add Google Sign-In integration | 3 | 3 | Pending |
| P3.45 Add Facebook Sign-In integration | 3 | 2 | Pending |
| P3.46 Add error tracking integration (Sentry-style) | 3 | 2 | Pending |
| P3.47 Add performance monitoring (Web Vitals) | 3 | 2 | Pending |
| P3.48 Add shopping bag persistence across devices (server-side cart) | 3 | 1 | Pending |
| P3.49 Add wishlist persistence across devices | 3 | 2 | Pending |
| P3.50 Add SEO-friendly URLs for all pages | 3 | 2 | Pending |
| P3.51 Add canonical URL tags | 3 | 1 | Pending |
| P3.52 Add Open Graph tags for social sharing | 3 | 1 | Pending |
| P3.53 Add Twitter Card tags | 3 | 1 | Pending |
| P3.54 Add pagination with SEO-friendly prev/next link tags | 3 | 1 | Pending |
| P3.55 Add 301 redirects for old/legacy URL patterns | 3 | 1 | Pending |
| P4.1 Set up Vitest for unit testing | 4 | 1 | Pending |
| P4.2 Write unit tests for auth service (bcrypt, JWT, token refresh) | 4 | 2 | Pending |
| P4.3 Write unit tests for product service (CRUD, filtering, search) | 4 | 3 | Pending |
| P4.4 Write unit tests for cart service (add, update, remove, merge) | 4 | 3 | Pending |
| P4.5 Write unit tests for wishlist service (add, remove) | 4 | 3 | Pending |
| P4.6 Write unit tests for order service (create, status update) | 4 | 3 | Pending |
| P4.7 Write unit tests for coupon/checkout service | 4 | 3 | Pending |
| P4.8 Set up React Testing Library for component tests | 4 | 3 | Pending |
| P4.9 Write component tests for ProductCard | 4 | 2 | Pending |
| P4.10 Write component tests for Header (auth state, cart count) | 4 | 2 | Pending |
| P4.11 Write component tests for Footer (newsletter form) | 4 | 2 | Pending |
| P4.12 Write component tests for CartPage (empty, with items) | 4 | 2 | Pending |
| P4.13 Write component tests for LoginPage (validation, submit) | 4 | 2 | Pending |
| P4.14 Write component tests for ProductGrid (loading, empty, error) | 4 | 2 | Pending |
| P4.15 Write component tests for MegaMenu (hover, mobile) | 4 | 2 | Pending |
| P4.16 Write component tests for search bar (autocomplete) | 4 | 2 | Pending |
| P4.17 Set up Playwright or Cypress for E2E tests | 4 | 2 | Pending |
| P4.18 Write E2E test: user registration and login flow | 4 | 3 | Pending |
| P4.19 Write E2E test: browse products, add to cart, checkout | 4 | 4 | Pending |
| P4.20 Write E2E test: search for product, filter results | 4 | 4 | Pending |
| P4.21 Write E2E test: add to wishlist, view wishlist | 4 | 3 | Pending |
| P4.22 Write E2E test: guest user cart persists after login | 4 | 4 | Pending |
| P4.23 Write E2E test: mobile responsive layout | 4 | 3 | Pending |
| P4.24 Write E2E test: accessibility keyboard navigation | 4 | 3 | Pending |
| P4.25 Write E2E test: cookie consent banner flow | 4 | 2 | Pending |
| P4.26 Set up Docker Compose for local development | 4 | 2 | Pending |
| P4.27 Create Dockerfile for frontend (Nginx) | 4 | 1 | Pending |
| P4.28 Create Dockerfile for backend (Node) | 4 | 1 | Pending |
| P4.29 Create Docker Compose with MySQL, backend, frontend | 4 | 1 | Pending |
| P4.30 Add health check endpoints | 4 | 1 | Pending |
| P4.31 Add CI/CD configuration (GitHub Actions) | 4 | 1 | Pending |
| P4.32 Add linting configuration (ESLint + Prettier) | 4 | 2 | Pending |
| P4.33 Add pre-commit hooks (lint-staged) | 4 | 1 | Pending |
| P4.34 Add performance budget test (Lighthouse CI) | 4 | 1 | Pending |
| P4.35 Create seed script with realistic product data | 4 | 1 | Pending |
| P4.36 Create demo user account for testing | 4 | 2 | Pending |

**Total estimated effort: 453 hours**
