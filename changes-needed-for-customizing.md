# COMPLETE MIGRATION AUDIT: Family Spirit → Leather Goods Store

> **Generated**: Read-only analysis — no code was modified.
> **Date**: 2026-07-04
> **Scope**: Every layer of the project (frontend, backend, database, APIs, admin, SEO, static content, filters, navigation, brands, hardcoded content)

---

## 1. CURRENT INFORMATION ARCHITECTURE

### 1.1 Header Top Bar — `client/src/components/Header.jsx` (hardcoded)

| Current Item | Link | Keep? |
|---|---|---|
| Order tracking | `/account` | **Keep** |
| Returns | `/` | **Keep** |
| Help & Contact | `/` | **Keep** |

### 1.2 Header Main Nav Tabs — `server/src/services/menu.service.js` (hardcoded, 677 lines)

| Tab | Label | Link | Leather Store? |
|---|---|---|---|
| 1 | New arrivals | `/new-arrivals` | **Keep** |
| 2 | Women | `/women` | **Rename → Women's Shoes** |
| 3 | Men | `/men` | **Rename → Men's Shoes** |
| 4 | Children | `/children` | **Remove** |
| 5 | {N} Brands | `/brands` | **Keep** |
| 6 | Ecofriendly fashion | `/eco-friendly` | **Remove** |
| 7 | SNEAKERS | `/sneakers` | **Remove** |
| 8 | Sport | `/sport` | **Remove** (subcategory only) |
| 9 | Outlet % | `/clearance` | **Keep → rename Outlet/Sales** |
| 10 | Exclusives | `/exclusives` | **Replace with Hebron Premium** |
| 11 | Luxury | `/luxury` | **Remove** |

**New tabs needed**: New Arrivals, Men's Shoes, Women's Shoes, Hebron Premium, Bags & Wallets, Best Sellers, Outlet/Sales

### 1.3 Footer — `server/src/services/footer.service.js`

| Section | Current | Leather Store? |
|---|---|---|
| Newsletter genders | "Women's fashion", "Men's fashion" | **Rename labels** |
| Sponsor | "Win $10" → `/sponsor` | **Remove** |
| Student | "20% off for students" → `/student` | **Remove** |
| Universe column | Bags, New arrivals, Outlet, Large sizes, Trends `/trends-fashion?category=2` | **Modify** |
| Services column | Marketplace | **Remove** |
| Top Brands | Birkenstock, adidas, Converse, Crocs, Geox, Puma, Vans, Timberland, Nike, New Balance | **Replace** with leather/shoe brands |
| Social links | All → `/help` (placeholder) | **Replace** with real links |
| Flags | France, UK, Italy, Spain, Germany | **Keep or replace** |

### 1.4 Homepage Sections — `client/src/pages/HomePage.jsx`

| Section | Data Source | Leather Store? |
|---|---|---|
| Influencer carousel | `home.service.js` → `Influencer` table | **Remove** |
| Trends carousel | `home.service.js` → `Trend` table | **Remove or repurpose** |
| Last Viewed | `RecentlyViewed` table + context | **Keep** |
| Bags hero (hardcoded) | Static image `/images/home_sacs.webp` | **Keep** |
| New Products - Shoes | `home.service.js` → featured products | **Keep** |
| Dream in Green hero | Static image | **Remove** |
| Brands carousel | `HomeBrand` table | **Keep** |
| Eminence hero | Static image | **Remove** |
| Moony Mood hero | Static image | **Remove** |
| Carlington hero | Static image | **Remove** |
| New Products - Clothes | `home.service.js` → hardcoded clothes query | **Replace** with Hebron Premium or Bestsellers |

### 1.5 Category Tree Sidebar — `client/src/components/CategoryTree.jsx` (hardcoded)

| Section | Keywords | Leather Store? |
|---|---|---|
| Shoes | shoe, boot, sneaker, trainer, sandal, loafer | **Keep & expand** |
| Handbags | bag, purse, wallet, clutch | **Keep & rename to Bags** |
| Clothes | cloth, shirt, pant, dress, jacket, coat, jean, trouser, sweater, jumper, short, sock | **Remove** |
| Accessories | accessor, hat, belt, scarf | **Keep & narrow to leather accessories** |

### 1.6 Database Categories — `server/prisma/seed.js`

| Top-level (11) | Subcategories | Leather Store? |
|---|---|---|
| Shoes (16 subcats) | Trainers, Sandals, Mules, Flip-flops, Loafers, Ankle boots, Skate shoes, Flat shoes, Roller shoes, Derby shoes, Boots, Court shoes, Espadrilles, Slip ons, Slippers, Sports shoes | **Major redesign** |
| Sneakers | (none) | **Remove** (merge into Shoes) |
| Boots | (none) | **Remove** (merge into Shoes) |
| Sandals | (none) | **Remove** (merge into Shoes) |
| Clothes (20 subcats) | Jackets, T-shirts, Joggers, Jumpers, Swimwear, Bodysuits, Boxer shorts, Boxers, Coats, Dress shirts, Fleece, Jeans, Jumpsuits, Leggings, Pyjamas, Shorts, Socks, Suits, Trousers, Underpants | **Remove entirely** |
| Bags (12 subcats) | Messenger, Rucksacks, Shopper, Briefcases, Computer, Pencil Cases, Pouches/Clutches, Sports, Suitcase, Travel, Vanity, Wallets/Purses | **Simplify** |
| Accessories (2 subcats) | Shoe accessories, Care | **Keep & expand** |
| Exclusives | (none) | **Replace with Hebron Premium** |
| Sport | (none) | **Remove** |
| Luxury | (none) | **Remove** |
| Beauty | (none) | **Remove** |

---

## 2. PRODUCT MODEL ANALYSIS

### 2.1 Current Fields — `server/prisma/schema.prisma`

| Field | Type | Used? | Leather Store? |
|---|---|---|---|
| id | String @id | ✅ | **Keep** |
| name | String | ✅ | **Keep** |
| slug | String @unique | ✅ | **Keep** |
| description | String? | ✅ | **Keep** |
| price | Float | ✅ | **Keep** (consider Decimal for currency precision) |
| compareAtPrice | Float? | ✅ | **Keep** |
| isVisible | Boolean | ✅ | **Keep** |
| gender | String? | ✅ | **Keep** (remove B/G values — only men/women now) |
| isNew | Boolean | ✅ | **Keep** |
| isEco | Boolean | ✅ **Fashion-specific** | **Remove or repurpose** (could become isHebronPremium) |
| stock | Int | ✅ (but redundant with ProductVariant) | **Keep** |
| color | String? | ❌ **Vestigial** (variants handle this) | **Remove** |
| size | String? | ❌ **Vestigial** (variants handle this) | **Remove** |
| deletedAt | DateTime? | ✅ | **Keep** |
| brandId | String FK | ✅ | **Keep** |
| categoryId | String FK | ✅ | **Keep** |
| createdAt | DateTime | ✅ | **Keep** |
| updatedAt | DateTime | ✅ | **Keep** |

### 2.2 Fields to ADD for Leather Goods

| Field | Type | Reason |
|---|---|---|
| `material` | String? | "Genuine Leather", "Full Grain Leather", "Synthetic", "Canvas", "Patent Leather" |
| `leatherType` | String? | "Medical Genuine Leather (Hebron)", "Italian Calfskin", "Nubuck", "Suede" |
| `isMedical` | Boolean | Medical shoe flag |
| `isHebronPremium` | Boolean | Hebron Premium collection flag |
| `heelHeight` | String? | "Flat (0-1cm)", "Low (2-4cm)", "Medium (5-7cm)", "High (8cm+)" |
| `closureType` | String? | "Lace-up", "Slip-on", "Zip", "Buckle", "Velcro", "Magnetic" |
| `width` | String? | "Narrow", "Standard", "Wide", "Extra Wide" |
| `bagType` | String? | "Tote", "Crossbody", "Shoulder", "Backpack", "Wallet", "Clutch", "Gift Set" |
| `walletType` | String? | "Bifold", "Trifold", "Card Holder", "Money Clip", "Zip Around" |
| `isGiftSet` | Boolean | Gift set product flag |
| `countryOfOrigin` | String? | "Hebron", "Italy", "Spain", etc. |

### 2.3 ProductVariant Model

| Field | Leather Store? |
|---|---|
| id | **Keep** |
| productId FK | **Keep** |
| sku | **Keep** (make required, remove default `""`) |
| color | **Keep** (essential for shoes/bags) |
| size | **Keep** (essential for shoes/bags — EU, US, UK sizing) |
| price (nullable) | **Keep** |
| compareAtPrice (nullable) | **Keep** |
| stock | **Keep** |
| isActive | **Keep** |
| images (ProductVariantImage[]) | **Keep** |

---

## 3. CATEGORY SYSTEM

### 3.1 Current Hierarchy — `server/prisma/schema.prisma` + `seed.js`

```
Category (self-referencing via parentId)
├── Shoes
│   ├── Trainers, Sandals, Mules/Clogs, Flip-flops/Slides, Loafers & Boat shoes,
│   │   Ankle boots/Boots, Skate shoes, Flat shoes, Roller shoes,
│   │   Derby shoes & Brogue shoes, Boots, Court shoes, Espadrilles,
│   │   Slip ons, Slippers, Sports shoes
├── Sneakers (standalone)
├── Boots (standalone)
├── Sandals (standalone)
├── Clothes (20 subcategories — REMOVED)
├── Bags (12 subcategories)
├── Accessories (2 subcategories)
├── Exclusives (standalone)
├── Sport (standalone)
├── Luxury (standalone)
├── Beauty (standalone — REMOVED)
```

### 3.2 Current URLs

- `/women`, `/men` — gender-based product listing
- `/:gender/:subcategory` — dynamic gender+category (e.g., `/women?category=shoes`)
- `/sneakers`, `/sport`, `/luxury`, `/exclusives`, `/beauty` — category-based standalone pages
- `/bags`, `/accessories` — standalone pages
- `/clearance` — outlet page
- `/new-arrivals` — new arrivals page
- `/eco-friendly` — eco page (REMOVED)

### 3.3 Current Menu Generation

- `menu.service.js` manually constructs the full navigation tree with hardcoded labels, links, icons, columns
- NOT data-driven from the database
- Categories are fetched separately via `GET /api/categories` for sidebar filters

### 3.4 Current Filtering Logic

- `CategoryTree.jsx` uses hardcoded `CATEGORY_SECTIONS` with keyword matching
- `HorizontalFilters.jsx` uses hardcoded `FILTER_BOXES` with mapping dictionaries
- `products.service.js` `getFilters()` returns hardcoded arrays + dynamic data

---

## 4. FILTER SYSTEM

### 4.1 Primary Filters (FILTER_BOXES in `HorizontalFilters.jsx`)

| Filter | Key | Source | Leather Store? |
|---|---|---|---|
| Budget | sp | Hardcoded `< 70€ / > 70€` | **Keep** |
| Size | size_id | `fd.sizes.shoes` + `clothes` | **Keep** (remove clothes section) |
| Gender | gender | H/M/F/B/G mapping | **Keep** (remove B/G — only Men/Women) |
| Types | type | 8 hardcoded types | **Simplify** to Shoes, Bags, Accessories |
| Brands | marque | Dynamic from DB | **Keep** |
| Colour | colors | Dynamic from DB | **Keep** |
| Model | modele_id | Dynamic from DB (search) | **Keep** |

### 4.2 Secondary Filters (SECONDARY_FILTER_BOXES)

| Filter | Key | Source | Leather Store? |
|---|---|---|---|
| Ethical fashion | ma | 5 hardcoded options | **Remove** (or repurpose as Material/Leather Type) |
| Seller | seller | 1 option (spartoo) | **Remove** (single store — no marketplace) |
| Country of manufacture | country | 5 European countries | **Keep** (useful for Hebron/Italy origin) |
| Collection | collection | AH/PE seasons | **Keep** |
| Toe shape | bc | 4 shapes | **Keep** (shoe-specific) |
| Heel | talon | 5 height ranges | **Keep** (shoe-specific) |
| Trends | td | Dynamic from DB | **Remove** (if trends feature removed) |

### 4.3 Hidden Filters (never shown, in DOM)

| Key | Label | Leather Store? |
|---|---|---|
| stengel_composition | Materials | **UNHIDE** — very relevant for leather |
| voering_composition | Lining | **Keep hidden or unhide** (shoe lining) |
| first_composition | Insole | **Keep hidden or remove** |
| zool_composition | Sole | **UNHIDE** — relevant for shoes |
| typeferm | Type of fastening | **UNHIDE** — relevant for shoes/bags |
| tm | Calf circumference | **Remove** (clothing-specific) |
| tal | Heel shape | **UNHIDE** — shoe-specific |
| mot | Pattern | **Keep hidden or remove** |
| lt | Length | **Remove** |
| lm | Sleeve length | **Remove** (clothing-specific) |
| col | Collar | **Remove** (clothing-specific) |
| det | Detail | **Keep hidden or remove** |
| ct | Composition | **Keep hidden or remove** |
| cd | Lining | Already have this (duplicate of voering_composition) |
| cg | Material | Already have this (duplicate of stengel_composition) |

---

## 5. HOMEPAGE

| Section | Data Source | Keep? | Notes |
|---|---|---|---|
| Influencer Carousel | `Influencer` table | **Remove** | Not relevant for leather goods |
| Trends Carousel | `Trend` table | **Remove or repurpose** | Could become "Style Inspiration" |
| Last Viewed | `RecentlyViewed` table | **Keep** | Generic feature |
| Bags hero banner | Hardcoded image/link | **Keep** | Update image for leather bags |
| New Products - Shoes | Featured products query | **Keep** | Update to show leather products |
| Dream in Green hero | Hardcoded image/link | **Remove** | Brand-specific |
| Brands carousel | `HomeBrand` table | **Keep** | Update brands |
| Eminence hero | Hardcoded image/link | **Remove** | Brand-specific |
| Moony Mood hero | Hardcoded image/link | **Remove** | Brand-specific |
| Carlington hero | Hardcoded image/link | **Remove** | Brand-specific |
| New Products - Clothes | Clothes category query | **Replace** | Replace with "Hebron Premium Collection" or "Bestsellers" |

---

## 6. STATIC PAGES

| Page | Route | Leather Store? |
|---|---|---|
| About | `/about` | **Keep** (update content) |
| Contact | `/contact` | **Keep** |
| Help | `/help` | **Keep** |
| FAQ | `/faq` | **Keep** |
| Terms | `/terms-and-conditions` | **Keep** |
| Privacy | `/privacy` | **Keep** |
| Returns | `/returns` | **Keep** |
| Legal Mentions | `/legal-mentions` | **Keep** |
| Data Protection | `/data-protection` | **Keep** |
| Gift Voucher | `/gift-voucher` | **Keep** |
| Marketplace | `/marketplace` | **Remove** |
| Digital Service Act | `/digital-service-act` | **Remove or keep** (legal requirement?) |
| Mobile App | `/mobile-app` | **Keep** |
| Student | `/student` | **Remove** (unless student discount offered) |
| Sponsor | `/sponsor` | **Remove** |

---

## 7. BRANDS

### 7.1 Current Seeded Brands (18)

Nike, Reebok, Puma, Adidas, New Balance, Birkenstock, Converse, Tamaris, Vans, Superga, Geox, Crocs, Dr. Martens, Levi's, Tommy Hilfiger, L.L.Bean, Only, Desigual

### 7.2 Analysis

| Aspect | Assessment |
|---|---|
| Brands fit leather goods? | Partially. Athletic brands (Nike, Adidas, Puma, Crocs, Vans, Converse) don't fit. Dr. Martens, Geox, Tamaris are appropriate. |
| Fashion-specific wording? | `Brand.image` field (dead, duplicate of `logoUrl`). `Brand.description` (never seeded). `Brand.link` (never populated). |
| Coupled to shoes/clothes? | No — the Brand model is completely generic. Any brand can be added. |
| Keep as-is? | **Yes** — the Brand table, APIs, and admin panel need NO structural changes. Only seed data changes. |
| Admin CRUD? | **Keep** — fully functional for leather brands. |

### 7.3 Recommended New Brand Types

- **Leather specialists**: Hebron-based artisans, Italian tanneries
- **Shoe brands**: Clarks, ECCO, Loake, Barker, Timberland, CAT
- **Bag brands**: Fossil, Herschel, Kipling
- **Local/middle-eastern brands**: For Hebron leather products
- **Remove**: Purely athletic brands unless also selling casual leather shoes

---

## 8. DATABASE COMPLETE TABLE AUDIT

| Table | Status | Notes |
|---|---|---|
| User | ✅ **SAFE** | Generic auth |
| Address | ✅ **SAFE** | (add `country` field for international shipping) |
| Product | ⚠️ **Needs redesign** | Remove `color`/`size`, add `material`/`leatherType`/`isMedical`/`isHebronPremium` |
| ProductImage | ✅ **SAFE** | Gallery images |
| ProductVariant | ✅ **SAFE** | Variant sizes, colors, stock |
| ProductVariantImage | ✅ **SAFE** | Variant images |
| Category | ⚠️ **Needs redesign** | Remove clothes/beauty/sport/luxury, add new hierarchy |
| Brand | ✅ **SAFE** | Only seed data changes |
| Banner | ✅ **SAFE** | Generic hero banners |
| Cart | ✅ **SAFE** | Generic cart |
| CartItem | ✅ **SAFE** | Generic cart items |
| Order | ✅ **SAFE** | Generic orders |
| OrderItem | ✅ **SAFE** | Generic order items |
| Invoice | ✅ **SAFE** | Generic invoicing |
| Review | ✅ **SAFE** | Generic reviews (add `isVerifiedPurchase`?) |
| Coupon | ✅ **SAFE** | Generic coupons |
| GiftCard | ✅ **SAFE** | Generic gift cards |
| Notification | ✅ **SAFE** | Generic notifications |
| RefreshToken | ✅ **SAFE** | Generic auth |
| PasswordResetToken | ✅ **SAFE** | Generic auth |
| RecentlyViewed | ✅ **SAFE** | Generic |
| WishlistItem | ✅ **SAFE** | Generic |
| AuditLog | ✅ **SAFE** | Generic |
| IdempotencyRecord | ✅ **SAFE** | Infrastructure |
| Trend | ❓ **Remove or keep** | Only if editorial content kept |
| Influencer | ❌ **Remove** | Spartoo marketing feature |
| HomeBrand | ❌ **Remove or merge** | Redundant with `Brand.isFeatured` |
| Sponsor | ❌ **Remove** | Low-value referral |
| Newsletter | ✅ **SAFE** | Generic |
| ReturnRequest | ✅ **SAFE** | (add `orderItemId`, `refundAmount`, `trackingNumber` for production) |
| Page | ✅ **SAFE** | CMS pages |

---

## 9. API COMPLETE ENDPOINT AUDIT

### 9.1 Public Frontend APIs

| Endpoint | Current | Leather Store? |
|---|---|---|
| `GET /api/home/carousels` | Returns influencers, trends, products, clothes | **Modify** — remove influencers, replace clothes |
| `GET /api/home/banners` | Returns banners | **Keep** |
| `GET /api/home/trends` | Returns trends | **Remove** (if trends removed) |
| `GET /api/home/influencers` | Returns influencers | **Remove** |
| `GET /api/home/brands` | Returns brands + homeBrands | **Keep** |
| `GET /api/menu` | Hardcoded navigation tree | **Replace** — new leather store structure |
| `GET /api/footer` | Hardcoded footer data | **Modify** — new links, brands, social |
| `GET /api/products` | Full product listing/filtering | **Modify** — remove clothing filters |
| `GET /api/products/filters` | Returns all filter options | **Modify** — remove clothing, update types/styles |
| `GET /api/products/suggestions` | Search autocomplete | **Keep** |
| `GET /api/products/featured` | Featured products | **Keep** |
| `GET /api/products/slug/:slug` | Product detail | **Keep** |
| `GET /api/products/:id` | Product by ID | **Keep** |
| `GET /api/products/:id/related` | Related products | **Keep** |
| `GET /api/products/:id/reviews` | Product reviews | **Keep** |
| `GET /api/categories` | All visible categories | **Modify** — return new hierarchy |
| `GET /api/categories/:slug` | Single category | **Keep** |
| `GET /api/brands` | All brands | **Keep** |
| `GET /api/brands/featured` | Featured brands | **Keep** |
| `GET /api/brands/:slug` | Brand detail | **Keep** |
| `GET /api/trends` | All trends | **Remove** |
| `GET /api/trends/:id` | Single trend | **Remove** |
| `GET /api/pages/:slug` | CMS page | **Keep** |
| `GET /api/banners` | Inline stub (`{test:'banners'}`) | **Remove** (dead code) |
| `GET /api/influencers` | Inline stub (`{test:'influencers'}`) | **Remove** (dead code) |
| `GET /api/home-brands` | Inline stub (`{test:'home-brands'}`) | **Remove** (dead code) |

### 9.2 Auth & User APIs — All **Keep**

`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `POST /api/auth/password-reset/*`, `GET /api/auth/me`, `PUT /api/auth/me`, `PUT /api/auth/me/password`, `DELETE /api/auth/me`

### 9.3 Cart, Checkout, Wishlist — All **Keep**

`GET/POST/PUT/DELETE /api/cart/*`, `GET/POST /api/checkout/*`, `GET/POST/DELETE /api/wishlist/*`

### 9.4 Order APIs — All **Keep**

`GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders/:id/return-request`, `GET /api/orders/:id/return-status`

### 9.5 Other Public APIs

| Endpoint | Notes |
|---|---|
| `POST /api/coupons/validate` | **Keep** |
| `POST /api/newsletter` | **Keep** |
| `POST /api/giftcards/validate` | **Keep** |
| `GET /api/giftcards/denominations` | **Keep** |
| `POST /api/sponsor` | **Remove** |
| `POST /api/contact` | **Keep** |
| `POST /api/verify-email` | **Keep** |
| `GET /api/invoices/:id` | **Keep** |
| `GET /api/invoices/order/:orderId` | **Keep** |
| `GET /api/invoices/:id/download` | **Keep** |
| `GET /sitemap.xml` | **Modify** — remove deleted pages, reduce category URLs |
| `GET /robots.txt` | **Keep** |

### 9.6 Admin APIs

| Group | Notes |
|---|---|
| `POST /api/admin/auth/*` | **Keep** |
| `GET /api/admin/dashboard/stats` | **Keep** |
| `GET/POST/PUT/DELETE /api/admin/products/*` | **Keep** — update field handling for new product model |
| `GET/POST/PUT/DELETE /api/admin/categories/*` | **Keep** — new hierarchy |
| `GET/POST/PUT/DELETE /api/admin/brands/*` | **Keep** |
| `GET /api/admin/orders/*` | **Keep** |
| `PUT /api/admin/orders/:id/status` | **Keep** |
| `GET/PUT/DELETE /api/admin/users/*` | **Keep** |
| `GET/DELETE /api/admin/reviews/*` | **Keep** |
| `GET/POST/PUT/DELETE /api/admin/coupons/*` | **Keep** |
| `GET/POST/PUT/DELETE /api/admin/pages/*` | **Keep** |
| `GET/POST/PUT/DELETE /api/admin/gift-cards/*` | **Keep** |
| `GET/POST/PUT/DELETE /api/admin/trends/*` | **Remove** (if trends removed) |
| `GET/POST/PUT/DELETE /api/admin/banners/*` | **Keep** |
| `GET/POST/PUT/DELETE /api/admin/influencers/*` | **Remove** |
| `GET/POST/PUT/DELETE /api/admin/home-brands/*` | **Remove** |
| `GET/DELETE /api/admin/newsletters/*` | **Keep** |
| `GET/DELETE /api/admin/sponsors/*` | **Remove** |
| `GET/PUT /api/admin/returns/*` | **Keep** |
| `GET/POST/DELETE /api/admin/notifications/*` | **Keep** |
| `GET /api/admin/audit-logs` | **Keep** |
| `GET /api/admin/invoices/*` | **Keep** |
| `POST/PUT/DELETE /api/admin/upload/*` | **Keep** |

---

## 10. FRONTEND COMPONENTS AUDIT

| Component | File | Coupled to Fashion? | Leather Store? |
|---|---|---|---|
| Header | `Header.jsx` | Menu data is fashion-oriented | **Modify** — menu structure changes |
| Footer | `Footer.jsx` | Links/brands are fashion | **Modify** |
| Layout | `Layout.jsx` | Spartoo cookie key | **Modify** — rename `spartoo_cookie_consent` |
| SearchSuggestions | `SearchSuggestions.jsx` | No | **Keep** |
| CategoryTree | `CategoryTree.jsx` | Hardcoded sections include Clothes | **Modify** — remove Clothes section |
| HorizontalFilters | `HorizontalFilters.jsx` | Gender/type mapping, clothes sizes | **Modify** — remove clothing sizes, update mappings |
| AdvancedFilters | `AdvancedFilters.jsx` | Same gender/type mapping | **Modify** — remove clothing sizes, update mappings |
| ActiveFilters | `ActiveFilters.jsx` | No | **Keep** |
| ProductCard | `ProductCard.jsx` | isEco badge, generic | **Modify** — add Hebron Premium badge, remove isEco |
| ProductGrid | `ProductGrid.jsx` | No | **Keep** |
| Pagination | `Pagination.jsx` | No | **Keep** |
| SortBar | `SortBar.jsx` | No | **Keep** |
| LoadingState | `LoadingState.jsx` | No | **Keep** |
| ErrorState | `ErrorState.jsx` | No | **Keep** |
| EmptyState | `EmptyState.jsx` | No | **Keep** |
| ErrorBoundary | `ErrorBoundary.jsx` | No | **Keep** |
| ProtectedRoute | `ProtectedRoute.jsx` | No | **Keep** |
| LazyImage | `LazyImage.jsx` | No | **Keep** |
| NotificationBell | `NotificationBell.jsx` | No | **Keep** |
| LastViewedCarousel | `LastViewedCarousel.jsx` | No | **Keep** |
| SEOHead | `SEOHead.jsx` | Description mentions "clothing" | **Modify** text |
| CMSRenderer | `CMSRenderer.jsx` | No | **Keep** |
| InstallPrompt | `InstallPrompt.jsx` | No | **Keep** |
| StarRating | `StarRating.jsx` | No | **Keep** |

---

## 11. ADMIN PANEL AUDIT

| Module | Page | Leather Store? | Changes |
|---|---|---|---|
| Auth | LoginPage | **Keep** | None |
| Dashboard | DashboardPage | **Keep** | None |
| Products | ProductsPage | **Keep** | Generic table — no changes |
| Products | ProductFormPage | **Modify** | Remove isEco, color, size. Add material, leatherType, isMedical, isHebronPremium. Update gender selector (remove Boy/Girl) |
| Categories | CategoriesPage | **Modify** | New hierarchy for category selector |
| Brands | BrandsPage | **Keep** | None |
| Orders | OrdersPage | **Keep** | None |
| Orders | OrderDetailPage | **Keep** | None |
| Users | UsersPage | **Keep** | None |
| Reviews | ReviewsPage | **Keep** | None |
| Coupons | CouponsPage | **Keep** | None |
| Gift Cards | GiftCardsPage | **Keep** | None |
| CMS Pages | PagesPage | **Keep** | None |
| Trends | TrendsPage | **Remove** | If trends feature removed |
| Banners | BannersPage | **Keep** | None |
| Influencers | InfluencersPage | **Remove** | Spartoo feature |
| Home Brands | HomeBrandsPage | **Remove** | Redundant with Brands |
| Newsletter | NewslettersPage | **Keep** | None |
| Sponsors | SponsorsPage | **Remove** | Low value |
| Returns | ReturnsPage | **Keep** | None |
| Notifications | NotificationsPage | **Keep** | None |
| Audit Logs | AuditLogsPage | **Keep** | None |
| Invoices | InvoicesPage | **Keep** | None |
| Invoices | InvoiceDetailPage | **Keep** | None |

**Admin sidebar** must hide/remove: Trends, Influencers, Home Brands, Sponsors.

---

## 12. SEO AUDIT

| Element | Current Text | Leather Store? |
|---|---|---|
| `index.html` `<title>` | "Family Spirit - Shoes, Bags & Clothing" | **Modify** — remove "& Clothing" |
| `index.html` `<meta description>` | "...shoes, bags, and clothing for women, men, and children." | **Modify** |
| `SEOHead.jsx` DEFAULT_DESC | "...shoes, bags, and clothing for women, men, and children." | **Modify** |
| OG:site_name | "Family Spirit" | **Keep or rename** |
| All listing page SEO descs | All contain "shoes, bags, and clothing" | **Modify all** |
| WomenPage.jsx desc | "Shop women's shoes, bags, and clothing." | **Modify** |
| MenPage.jsx desc | "Shop men's shoes, bags, and clothing." | **Modify** |
| NewArrivalsPage desc | "...shoes, bags, and clothing..." | **Modify** |
| ClearancePage desc | "...shoes, bags, and clothing." | **Modify** |
| EcoFriendlyPage desc | "Eco-Friendly & Sustainable Fashion" | **Remove page** |
| SneakersPage desc | "Sneakers" | **Remove page** |
| LuxuryPage desc | "Luxury Shoes & Designer Bags" | **Remove page** |
| BeautyPage desc | "Beauty & Cosmetics" | **Remove page** |
| SportPage desc | "Sport Shoes & Activewear" | **Remove page** |
| LargeSizesPage desc | "Large sizes in shoes and clothing" | **Remove page** |
| TrendsPage desc | "Fashion Trends" | **Remove page** |
| BrandsPage desc | "...top fashion brands." | **Modify** |
| ProductDetailPage titles | Based on product name | **Keep** (generic) |
| JSON-LD Organization | Placeholder phone `+1-800-000-0000` | **Update** with real contact info |
| Sitemap static pages | 27 including removed routes | **Reduce** to ~15 |
| Sitemap categories | 3 genders × ~42 categories | **Reduce** to 2 genders × ~10 categories |
| OG default image | `/images/og-default.jpg` | **CREATE** — file currently does not exist |
| `robots.txt` | `/sitemap.xml` (relative) | **Update** to full URL |

---

## 13. HARD-CODED FASHION CONTENT

### 13.1 All Terms Found in Codebase

| Term | Matches | Action |
|---|---|---|
| "fashion" | 14 files | **Remove or replace** in all contexts |
| "clothes" / "clothing" | 97+ matches | **Remove entirely** |
| "dress" (clothing) | 5 files | **Remove** |
| "shirt" | 6 files | **Remove** |
| "pants" / "trouser" | 4 files | **Remove** |
| "sneaker" | 14 files | **Remove** (no standalone page) |
| "trainer" (shoe type) | 18+ files | **Remove or keep as subcategory** |
| "sandal" | 14+ files | **Remove or keep as subcategory** |
| "boot" | 18+ files | **Remove or keep as subcategory** |
| "jacket" | 8 files | **Remove** |
| "jeans" | 10 files | **Remove** |
| "sock" | 2 files | **Remove** |
| "jumper" | 4 files | **Remove** |
| "swimwear" | 5 files | **Remove** |
| "underwear" | 8 files | **Remove** |
| "outfit" | 1 file | **Remove** |
| "lingerie" | 1 file | **Remove** |
| "beauty" | 5 files | **Remove** |
| "luxury" | 60+ files | **Remove** (replace with Hebron Premium) |
| "eco" / "eco-friendly" | 14+ files | **Remove** |
| "ethical" (fashion) | 9 files | **Remove** |
| "children" (category) | 16+ files | **Remove** |
| "spartoo" | 5 files | **Rename all** |
| "heels" / "heel" | 10 files | **Keep** (shoe-specific) |
| "toe" (shape) | 8 files | **Keep** (shoe-specific) |
| Gender codes H/F/B/G | 10 files | **Remove B/G** — keep only Men/Women |
| "purse" | 1 file | **Keep** (bag category) |
| "clutch" (bag) | 5 files | **Keep** (bag category) |
| "wallet" | 3 files | **Keep** (bag category) |
| "rucksack" | 6 files | **Keep or remove** |
| "briefcase" | 4 files | **Keep or remove** |
| "suitcase" | 5 files | **Keep or remove** |
| "sport" (category) | 10 files | **Remove** (replace with Sport & Gym subcategory) |

### 13.2 Categories to Remove from Seed/DB

All `cat-clothes-*` (20 subcategories), `cat-beauty`, `cat-sneakers` (standalone), `cat-boots` (standalone), `cat-sandals` (standalone), `cat-sport`, `cat-luxury`

### 13.3 Styles to Remove from `products.service.js`

All `clothes-*` style labels (~20 entries):
`clothes-jackets`, `clothes-t-shirts-polo-shirts`, `clothes-joggers-tracksuits`, `clothes-jumpers-cardigans`, `clothes-swimwear`, `clothes-bodysuits`, `clothes-boxer-shorts`, `clothes-boxers`, `clothes-coats`, `clothes-dress-shirts`, `clothes-fleece`, `clothes-jeans`, `clothes-jumpsuits-dungarees`, `clothes-leggings`, `clothes-pyjamas-nightgowns`, `clothes-shorts`, `clothes-socks-tights`, `clothes-suits-ties`, `clothes-trousers`, `clothes-underpants-brief`

Also: `shoes-skate-shoes`, `shoes-roller-shoes`, `shoes-court-shoes`

---

## 14. COMPLETE MIGRATION TABLE

| # | Current Item | Location | Purpose | Keep | Rename | Replace | Remove | Notes |
|---|---|---|---|---|---|---|---|---|
| 1 | Category: Clothes (20 subcats) | `schema.prisma`, `seed.js` | Fashion clothing | | | | **Remove** | Not selling clothes |
| 2 | Category: Beauty | `schema.prisma`, `seed.js` | Cosmetics | | | | **Remove** | Not selling beauty |
| 3 | Category: Sneakers | `schema.prisma`, `seed.js` | Sneakers standalone | | **Merge into Shoes** | | | No standalone page |
| 4 | Category: Boots | `schema.prisma`, `seed.js` | Boots standalone | | **Merge into Shoes** | | | No standalone page |
| 5 | Category: Sandals | `schema.prisma`, `seed.js` | Sandals standalone | | **Merge into Shoes** | | | No standalone page |
| 6 | Category: Sport | `schema.prisma`, `seed.js` | Sport category | | | | **Remove** | Subcategory only |
| 7 | Category: Luxury | `schema.prisma`, `seed.js` | Luxury products | | | | **Remove** | Replace with Hebron Premium |
| 8 | Category: Exclusives | `schema.prisma`, `seed.js` | Exclusives | | **Replace with Hebron Premium** | | | New collection entity |
| 9 | Category: Accessories (2 subcats) | `schema.prisma`, `seed.js` | Accessories | **Keep & expand** | | | | Add leather-specific subcategories |
| 10 | Product.color field | `schema.prisma` | Legacy flat color | | | | **Remove** | Variations handle this |
| 11 | Product.size field | `schema.prisma` | Legacy flat size | | | | **Remove** | Variations handle this |
| 12 | Product.isEco field | `schema.prisma` | Eco-friendly flag | **Repurpose** | | | | Could become `isHebronPremium` |
| 13 | Product.price as Float | `schema.prisma` | Price | **Keep** but use Decimal | | | | Avoid floating-point currency issues |
| 14 | ProductVariant.sku default "" | `schema.prisma` | SKU | **Fix default** | | | | Make required field |
| 15 | Brand.image field | `schema.prisma` | Duplicate of `logoUrl` | | | | **Remove** | Dead field |
| 16 | Category.iconClass field | `schema.prisma` | Spartoo CSS icon | | | | **Remove** | Spartoo-specific |
| 17 | User.address (TEXT) | `schema.prisma` | Flat address | | | | **Remove** | Redundant with Address table |
| 18 | Influencer model | `schema.prisma` | Influencer marketing | | | | **Remove** | Spartoo feature |
| 19 | Sponsor model | `schema.prisma` | Friend referral | | | | **Remove** | Low value |
| 20 | Trend model | `schema.prisma` | Fashion trends | **Keep or remove** | | | | Only if editorial content kept |
| 21 | HomeBrand model | `schema.prisma` | Brand carousel | **Merge into Brand** | | | | Use `Brand.isFeatured` instead |
| 22 | menu.service.js (677 lines) | `server/src/services/` | Navigation menu | | | **Replace** | | Entirely new leather store structure |
| 23 | footer.service.js | `server/src/services/` | Footer data | **Modify** | | | | New links, brands, social |
| 24 | home.service.js `getCarousels()` | `server/src/services/` | Homepage data | **Modify** | | | | Remove influencers, clothes section |
| 25 | products.service.js `getFilters()` | `server/src/services/` | Filter options | **Modify** | | | | Remove clothing, update types/styles |
| 26 | app.js inline stubs (3 endpoints) | `server/src/app.js` | Dead code | | | | **Remove** | Never implemented |
| 27 | dashboard.service.js | `server/src/services/` | Unused file | | | | **Remove** | Confirmed unused |
| 28 | Route: `/women` | `App.jsx` | Women's products | **Rename/restructure** | **Women's Shoes** | | | New subcategory logic |
| 29 | Route: `/men` | `App.jsx` | Men's products | **Rename/restructure** | **Men's Shoes** | | | New subcategory logic |
| 30 | Route: `/children` | `App.jsx` | Children | | | | **Remove** | |
| 31 | Route: `/sneakers` | `App.jsx` | Sneakers | | | | **Remove** | |
| 32 | Route: `/sport` | `App.jsx` | Sport | | | | **Remove** | Subcategory only |
| 33 | Route: `/beauty` | `App.jsx` | Beauty | | | | **Remove** | |
| 34 | Route: `/luxury` | `App.jsx` | Luxury | | | | **Remove** | |
| 35 | Route: `/exclusives` | `App.jsx` | Exclusives | | **Replace** | | | Hebron Premium page |
| 36 | Route: `/eco-friendly` | `App.jsx` | Eco | | | | **Remove** | |
| 37 | Route: `/accessories` | `App.jsx` | Accessories | **Keep** | | | | Leather accessories |
| 38 | Route: `/large-sizes` | `App.jsx` | Large sizes | | | | **Remove** | |
| 39 | Route: `/marketplace` | `App.jsx` | Marketplace | | | | **Remove** | |
| 40 | Route: `/trends-fashion` (redirect) | `App.jsx` | Spartoo legacy | | | | **Remove** | |
| 41 | Route: `/mobile/women` (redirect) | `App.jsx` | Spartoo legacy | | | | **Remove** | |
| 42 | Route: `/student` | `App.jsx` | Student discount | **Keep or remove** | | | | Optional |
| 43 | Route: `/sponsor` | `App.jsx` | Friend referral | | | | **Remove** | |
| 44 | Header: main nav tabs | `Header.jsx` + `menu.service.js` | Navigation | | | **Replace** | | New leather store menu |
| 45 | Footer: sponsor section | `Footer.jsx` + API | Marketing | | | | **Remove** | |
| 46 | Footer: student section | `Footer.jsx` + API | Marketing | | | | **Remove** | |
| 47 | Footer: top brands | `Footer.jsx` + API | Brand showcase | **Replace** | | | | Leather/shoe brands |
| 48 | Footer: social links | `Footer.jsx` + API | Social | **Replace** | | | | All point to `/help` |
| 49 | CategoryTree: CATEGORY_SECTIONS | `CategoryTree.jsx` | Sidebar filter | **Modify** | | | | Remove Clothes section |
| 50 | HorizontalFilters: FILTER_BOXES | `HorizontalFilters.jsx` | Top filters | **Modify** | | | | Remove clothing sizes |
| 51 | HorizontalFilters: secondary filters | `HorizontalFilters.jsx` | Secondary | **Modify** | | | | Remove Ethical, Seller |
| 52 | HorizontalFilters: gender mapping | `HorizontalFilters.jsx` | H/F/B/G | **Modify** | | | | Remove B/G |
| 53 | HorizontalFilters: type mapping | `HorizontalFilters.jsx` | Type codes | **Modify** | | | | Remove watches, underwear, home |
| 54 | AdvancedFilters: gender mapping | `AdvancedFilters.jsx` | H/F/B/G | **Modify** | | | | Remove B/G |
| 55 | AdvancedFilters: type mapping | `AdvancedFilters.jsx` | Type codes | **Modify** | | | | Remove watches, underwear, home |
| 56 | ProductCard: isEco badge | `ProductCard.jsx` | Eco badge | | **Replace** | | | Replace with Hebron Premium badge |
| 57 | ProductDetailPage: Spartoo element IDs | `ProductDetailPage.jsx` | Spartoo refs | **Rename** | | | | Remove "spartoo" suffix |
| 58 | HomePage: Influencer section | `HomePage.jsx` | Social proof | | | | **Remove** | |
| 59 | HomePage: Trends section | `HomePage.jsx` | Editorial | **Keep or remove** | | | | |
| 60 | HomePage: Clothes section | `HomePage.jsx` | New clothes | | **Replace** | | | Hebron Premium or Bestsellers |
| 61 | Admin: ProductFormPage fields | `admin/pages/ProductFormPage.jsx` | Product editing | **Modify** | | | | Remove isEco, color, size. Add material, leatherType, isMedical, isHebronPremium |
| 62 | Admin: Sidebar nav items | `admin/components/Sidebar.jsx` | Navigation | **Modify** | | | | Remove Trends, Influencers, HomeBrands, Sponsors |
| 63 | Admin: Categories page | `admin/pages/CategoriesPage.jsx` | Category CRUD | **Modify** | | | | New hierarchy in selector |
| 64 | Admin: Trends page | `admin/pages/TrendsPage.jsx` | Trend CRUD | **Remove** | | | | |
| 65 | Admin: Influencers page | `admin/pages/InfluencersPage.jsx` | Influencer CRUD | **Remove** | | | | |
| 66 | Admin: HomeBrands page | `admin/pages/HomeBrandsPage.jsx` | Brand showcase | **Remove** | | | | |
| 67 | Admin: Sponsors page | `admin/pages/SponsorsPage.jsx` | Referrals | **Remove** | | | | |
| 68 | SEO: "shoes, bags, and clothing" | 20+ files | Meta descriptions | **Modify all** | | | | Replace with appropriate text |
| 69 | SEO: Site title | `index.html` | Browser title | **Modify** | | | | Remove "& Clothing" |
| 70 | SEO: Sitemap | `routes/sitemap.js` | XML sitemap | **Modify** | | | | Remove deleted pages, update counts |
| 71 | SEO: OG default image | `/images/og-default.jpg` | Social sharing | **CREATE** | | | | File currently missing |
| 72 | Cookie key: spartoo_cookie_consent | `Layout.jsx` | Cookie consent | **Rename** | | | | Remove Spartoo brand |
| 73 | seed.js (977 lines) | `prisma/seed.js` | Demo data | **Replace** | | | | Leather product catalog |
| 74 | Static: Marketplace page | `pages/MarketplacePage.jsx` | Info page | | | | **Remove** | |
| 75 | Static: Digital Service Act | `pages/DigitalServiceActPage.jsx` | Legal | **Keep or remove** | | | | Legal compliance check |
| 76 | Static: Student page | `pages/StudentPage.jsx` | Student discount | | | | **Remove** | Unless needed |
| 77 | `references/` directory | `/references/` | Spartoo snapshots | | | | **Remove** | No longer needed |
| 78 | AGENTS.md | `AGENTS.md` | Project conventions | **Modify** | | | | Update business rules |
| 79 | Seller: "spartoo" value | `products.service.js` | Seller filter | **Rename** | | | | Change to store name |
| 80 | Footer: Trends link | `footer.service.js` | `/trends-fashion?category=2` | **Remove** | | | | Spartoo PHP-style URL |
| 81 | CSS filenames with `_SP-` suffix | `client/public/css/` | Spartoo stylesheets | **Rename** | | | | Optional — cosmetic |
| 82 | Footer: country flags | `footer.service.js` | International | **Keep or replace** | | | | Depends on target market |
| 83 | Unhide: Materials filter | `AdvancedFilters.jsx` | Hidden filter | **UNHIDE** | | | | Very relevant for leather |

---

## PRIORITY SUMMARY

| Priority | Items | Focus |
|---|---|---|
| **Critical** (must do) | 22, 26, 28, 29, 44, 50-55, 68, 69, 72, 73 | Navigation, routes, filters, SEO, menu, seed data |
| **High** (should do) | 1, 8, 10-12, 24, 25, 56, 58-60, 61, 62, 70 | Categories, product model, homepage, admin form |
| **Medium** (nice to fix) | 14, 16, 18, 19, 20, 21, 23, 45-48, 57, 63-67, 71, 77 | Dead code cleanup, footer, admin nav, brands |
| **Low** (cosmetic/optional) | 27, 39, 40, 41, 74, 75, 76, 78, 79, 80, 81, 82, 83 | Stubs, redirects, static pages, docs |

---

**END OF AUDIT — 83 actionable items identified.**

---

## APPENDIX A: CURRENT FILE STATE (Snapshot 2026-07-04)

### A.1 Prisma Schema — `server/prisma/schema.prisma`

**Product model** (lines 9-42):
- Has `color` (String?) and `size` (String?) vestigial fields — variants handle these
- Has `isEco` (Boolean) — fashion-specific, should repurpose as `isHebronPremium`
- Missing: `material`, `leatherType`, `isMedical`, `isHebronPremium`, `heelHeight`, `closureType`, `width`, `bagType`, `walletType`, `isGiftSet`, `countryOfOrigin`

**Category model** (lines 88-102):
- Has `iconClass` (String?) — Spartoo-specific, remove
- Self-referencing via `parentId` — good for hierarchy

**Brand model** (lines 104-118):
- Has `image` (String?) — dead field, duplicate of `logoUrl`
- Has `link` (String?) — never used

**Influencer model** (lines 167-176): Spartoo feature, remove.

**Trend model** (lines 178-185): Optional editorial feature, remove if not needed.

**HomeBrand model** (lines 187-196): Redundant with `Brand.isFeatured`, remove.

**Sponsor model** (lines 455-461): Low-value referral feature, remove.

### A.2 Menu Service — `server/src/services/menu.service.js`

677 lines, entirely hardcoded. Fetches categories/brands/trends from DB but menu structure is hardcoded. Current tabs:
1. New arrivals (keep, modify links)
2. Women (keep, restructure — remove clothes/underwear/sport/luxury, keep shoes/bags)
3. Men (keep, restructure — same)
4. Children (remove)
5. Brands (keep)
6. Ecofriendly fashion (remove)
7. SNEAKERS (remove)
8. Sport (remove)
9. Outlet % (keep, update links — remove clothes refs)
10. Exclusives (replace with Hebron Premium)
11. Luxury (remove)

Total hardcoded clothing links to remove: ~60 across all tabs.

### A.3 Footer Service — `server/src/services/footer.service.js`

110 lines, mostly hardcoded. Key issues:
- `sponsor` section (lines 30-34): Remove
- `student` section (lines 35-39): Remove
- `Universe` column (lines 42-51): Has Large sizes, Trends — remove
- `Services` column (lines 63-67): Has Marketplace — remove
- `topBrands` (lines 87-98): Fashion athletic brands — replace with leather/shoe brands
- `social` links all point to `/help` — replace with real URLs

### A.4 Home Service — `server/src/services/home.service.js`

95 lines. `getCarousels()` (line 14):
- Fetches `influencers` (line 21) — remove
- Fetches `trends` (line 22) — remove or keep
- Fetches `clothesCategory` + `clothesProducts` (lines 15-17, 29-37) — remove
- Only keep: `featuredProducts`

`getTrends()` (line 78) and `getInfluencers()` (line 89): Remove both functions.

### A.5 Products Service — `server/src/services/products.service.js`

724 lines. Key issues:

**Select blocks** (lines 5-38): Include `color`, `size`, `isEco` — remove all three.

**buildWhereClause** (lines 40-157):
- `filters.size` (line 78-80): Filters on `where.size` — change to variant-based filtering
- `filters.color` (line 81-83): Same
- `filters.isEco` (line 93): Remove
- `filters.seller` (line 117-119): Rename from `spartoo`
- `filters.ethical` (line 120-122): Remove

**getFilters()** (lines 358-540):
- `sizes.clothes` and `sizes.home` (lines 437-439) — remove
- `genderOptions` includes B/G (lines 464-469) — remove Boy/Girl
- `typeOptions` includes Clothing, Watches, Underwear, Home (lines 470-479) — simplify
- `sellers` has `spartoo` (lines 480-482) — rename
- `ethical` options (lines 507-513) — remove
- `styleLabels` (lines 514-538) — remove all `clothes-*` entries (~20), remove `shoes-skate-shoes`, `shoes-roller-shoes`, `shoes-court-shoes`

### A.6 Express App — `server/src/app.js`

285 lines. Three inline stub endpoints (lines 197-199):
```js
app.get('/api/banners', (req, res) => { res.json({test:'banners'}); });
app.get('/api/influencers', (req, res) => { res.json({test:'influencers'}); });
app.get('/api/home-brands', (req, res) => { res.json({test:'home-brands'}); });
```
These are dead code — remove all three. The real endpoints exist in `routes/home.js`.

Also has `trendsRoutes` (line 168, 208), `sponsorRoutes` (line 177, 216) — remove if features removed.
