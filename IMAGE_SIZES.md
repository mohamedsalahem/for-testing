# Image Asset Audit — Family Spirit

---

## Table of Contents

1. [Home Page](#1-home-page)
2. [Product Pages](#2-product-pages)
3. [Cart & Order](#3-cart--order)
4. [Wishlist](#4-wishlist)
5. [Brand Pages](#5-brand-pages)
6. [Trend Pages](#6-trend-pages)
7. [Categories](#7-categories)
8. [Header & Menu](#8-header--menu)
9. [CMS Pages](#9-cms-pages)
10. [Listing Pages](#10-listing-pages)
11. [Registration / Login](#11-registration--login)
12. [User / Review](#12-user--review)
13. [Placeholder / Utility](#13-placeholder--utility)
14. [Admin Panel — Upload Fields](#14-admin-panel--upload-fields)
15. [Issues Found](#15-issues-found)

---

## 1. Home Page

### Hero Banner

| Property | Value |
|---|---|
| **Used In** | `HomePage.jsx` `HeroBanner` |
| **Upload Size** | 1920 × 700 px |
| **Aspect Ratio** | ~16:5 (1920:600) |
| **Display Size** | 100% width, auto height (`max-width:100%; height:auto`) |
| **Object Fit** | `fill` (img default) |
| **Format** | WebP (Cloudinary auto) |
| **Max File Size** | < 400 KB |
| **Cloudinary Transform** | `q_auto,f_auto` (no width — full resolution) |

### Hero Banner (Mobile)

| Property | Value |
|---|---|
| **Used In** | `HomePage.jsx` `<source media="(max-width:699px)">` |
| **Upload Size** | 800 × 600 px |
| **Aspect Ratio** | 4:3 |
| **Display Size** | 100% width |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 250 KB |
| **Cloudinary Transform** | Same URL as desktop (separate field `banner.imageMobile`) |

### Influencer Card

| Property | Value |
|---|---|
| **Used In** | `HomePage.jsx` `InfluencerCard` |
| **Upload Size** | 450 × 600 px |
| **Aspect Ratio** | 3:4 |
| **Display Size** | `.carousel > div` ~200–330px wide. Image CSS: 290–313px width |
| **Object Fit** | `fill` |
| **Format** | WebP (Cloudinary auto) |
| **Max File Size** | < 150 KB |
| **Cloudinary Transform** | `w_450,q_auto,f_auto` |

### Trend Card

| Property | Value |
|---|---|
| **Used In** | `HomePage.jsx` `TrendCard` |
| **Upload Size** | 313 × 400 px |
| **Aspect Ratio** | 313:400 |
| **Display Size** | `.carousel > div` ~300–330px. CSS `width:290px` (desktop 313px) |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 120 KB |
| **Cloudinary Transform** | `w_313,q_auto,f_auto` |

### Brand Card (Home / Marques)

| Property | Value |
|---|---|
| **Used In** | `HomePage.jsx` `BrandCard` |
| **Upload Size** | 640 × 310 px |
| **Aspect Ratio** | ~64:31 (2.06:1) |
| **Display Size** | `.marques` min-width 320px. CSS `width:auto; max-width:100%` |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 100 KB |
| **Cloudinary Transform** | `w_640,q_auto,f_auto` |

### Featured Product (via ProductCard)

| Property | Value |
|---|---|
| **Used In** | `HomePage.jsx` via `ProductCard` |
| **Upload Size** | 313 × 400 px |
| **Aspect Ratio** | 313:400 |
| **Display Size** | CSS `.display_product3 .dis_content_img_product` → 250px width |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 120 KB |
| **Cloudinary Transform** | `w_313,q_auto,f_auto` |

### Last Viewed Product

| Property | Value |
|---|---|
| **Used In** | `LastViewedCarousel.jsx` |
| **Upload Size** | 300 × 400 px (recommended) |
| **Aspect Ratio** | 3:4 |
| **Display Size** | `.carousel > div` ~200px; `max-width:100%` |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 100 KB |
| **Cloudinary Transform** | `q_auto,f_auto` (no width — **should add width**) |

### Static Section Banner

| Property | Value |
|---|---|
| **Used In** | `HomePage.jsx` hardcoded data blocks |
| **Upload Size** | Varies by section |
| **Aspect Ratio** | Varies |
| **Display Size** | 100% width |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 200 KB |
| **Cloudinary Transform** | N/A (self-hosted `/images/*.webp`) |

---

## 2. Product Pages

### Product Main Image

| Property | Value |
|---|---|
| **Used In** | `ProductDetailPage.jsx` — `#productImage` |
| **Upload Size** | 800 × 1000 px |
| **Aspect Ratio** | 4:5 |
| **Display Size** | `.productBigView` container: 50% parent width |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 200 KB |
| **Cloudinary Transform** | `w_400,q_auto,f_auto` |

### Product Gallery Image (image_B, image_C, ...)

| Property | Value |
|---|---|
| **Used In** | `ProductDetailPage.jsx` — alternates via `activePhoto` state |
| **Upload Size** | 800 × 1000 px |
| **Aspect Ratio** | 4:5 |
| **Display Size** | Same container as main image (50% parent width) |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 200 KB |
| **Cloudinary Transform** | `w_400,q_auto,f_auto` |

### Product Thumbnail

| Property | Value |
|---|---|
| **Used In** | `ProductDetailPage.jsx` — `.productView` gallery |
| **Upload Size** | 120 × 150 px |
| **Aspect Ratio** | 4:5 |
| **Display Size** | `.productView` 5% parent width. Renders ~60–80px wide |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 30 KB |
| **Cloudinary Transform** | **None** — raw Cloudinary URL (**bug**) |

### Product Card (Grid)

| Property | Value |
|---|---|
| **Used In** | `ProductCard.jsx` — `.dis_content_img_product` |
| **Upload Size** | 313 × 400 px |
| **Aspect Ratio** | 313:400 |
| **Display Size** | CSS `.display_product3` → 250px width (33% of container) |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 120 KB |
| **Cloudinary Transform** | `w_313,q_auto,f_auto` |

### Product Card Hover / Zoom

| Property | Value |
|---|---|
| **Used In** | `ProductCard.jsx` — `.lazyZoom` inside `.dis_zoomInfo` |
| **Upload Size** | 313 × 400 px |
| **Aspect Ratio** | 313:400 |
| **Display Size** | Hidden by default. On hover: `.dis_zoomInfo` expands to 410×auto, img 350px wide |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 120 KB |
| **Cloudinary Transform** | `w_313,q_auto,f_auto` |

### Color Swatch

| Property | Value |
|---|---|
| **Used In** | `ProductCard.jsx` — `.zoom_color_list` |
| **Upload Size** | 40 × 40 px |
| **Aspect Ratio** | 1:1 |
| **Display Size** | CSS `width:40px` (overrides HTML attribute 30×30) |
| **Object Fit** | `cover` |
| **Format** | WebP |
| **Max File Size** | < 10 KB |
| **Cloudinary Transform** | `w_30,q_auto,f_auto` |

### Other Colours Carousel

| Property | Value |
|---|---|
| **Used In** | `ProductDetailPage.jsx` — `#other_color_prodcard` |
| **Upload Size** | 313 × 400 px |
| **Aspect Ratio** | 313:400 |
| **Display Size** | `.home_carousel` 1200px container. Item ~200px wide |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 120 KB |
| **Cloudinary Transform** | `q_auto,f_auto` (no width — **bug**) |

### Related Product Image

| Property | Value |
|---|---|
| **Used In** | `ProductDetailPage.jsx` — related products carousel |
| **Upload Size** | 313 × 400 px |
| **Aspect Ratio** | 3:4 |
| **Display Size** | `.carousel > div` ~200px wide |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 100 KB |
| **Cloudinary Transform** | `q_auto,f_auto` (no width — **bug**) |

### Recently Viewed Product

| Property | Value |
|---|---|
| **Used In** | `LastViewedCarousel.jsx` |
| **Upload Size** | 300 × 400 px |
| **Aspect Ratio** | 3:4 |
| **Display Size** | `.carousel > div` ~200px wide |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 100 KB |
| **Cloudinary Transform** | `q_auto,f_auto` (no width — **bug**) |

---

## 3. Cart & Order

### Cart Item Image

| Property | Value |
|---|---|
| **Used In** | `CartPage.jsx` — `.panier_product_description img` |
| **Upload Size** | 200 × 250 px |
| **Aspect Ratio** | 4:5 |
| **Display Size** | CSS: max-width 120px (desktop 200px) |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 60 KB |
| **Cloudinary Transform** | `w_150,q_auto,f_auto` |

### Order Item Image

| Property | Value |
|---|---|
| **Used In** | `OrderDetailPage.jsx` — `.panier_product_img` |
| **Upload Size** | 200 × 250 px |
| **Aspect Ratio** | 4:5 |
| **Display Size** | CSS: max-width 120px |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 60 KB |
| **Cloudinary Transform** | `w_150,q_auto,f_auto` |

### Cart Premium / Gift Image

| Property | Value |
|---|---|
| **Used In** | `CartPage.jsx` — `.panier_product_description_premium img` |
| **Upload Size** | 200 × 250 px |
| **Aspect Ratio** | 4:5 |
| **Display Size** | CSS: 80px width |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 30 KB |
| **Cloudinary Transform** | `w_150,q_auto,f_auto` |

> **Note:** Checkout page fetches `item.productImage` but **never renders it** (text-only). Order confirmation page has **no images**. Orders list page has **no images**.

---

## 4. Wishlist

### Wishlist Product Image

| Property | Value |
|---|---|
| **Used In** | `WishlistPage.jsx` — `.pdct_wish .img-product` |
| **Upload Size** | 200 × 250 px |
| **Aspect Ratio** | 4:5 |
| **Display Size** | CSS: `.pdct_wish .img-product img` → 200px width |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 60 KB |
| **Cloudinary Transform** | `w_200,q_auto,f_auto` |

---

## 5. Brand Pages

### Brand Hero Image

| Property | Value |
|---|---|
| **Used In** | `BrandDetailPage.jsx` |
| **Upload Size** | 1200 × 400 px |
| **Aspect Ratio** | 3:1 |
| **Display Size** | 100% width, auto height (`style={{ width:'100%', height:'auto' }}`) |
| **Object Fit** | `cover` (recommended) |
| **Format** | WebP |
| **Max File Size** | < 300 KB |
| **Cloudinary Transform** | `w_1200,q_auto,f_auto` |

### Brand Logo

| Property | Value |
|---|---|
| **Used In** | `ProductDetailPage.jsx` — `img.brandLogo` |
| **Upload Size** | 230 × 115 px |
| **Aspect Ratio** | 2:1 |
| **Display Size** | No explicit CSS width set. Fallback: `/images/fallback.png` if null |
| **Object Fit** | `contain` |
| **Format** | PNG / SVG / WebP |
| **Max File Size** | < 50 KB |
| **Cloudinary Transform** | **None** — raw URL (**should optimize**) |

> **Note:** `BrandsPage.jsx` (A–Z listing) is completely **text-only** — no brand card images displayed.

---

## 6. Trend Pages

### Trend Cover Image

| Property | Value |
|---|---|
| **Used In** | `TrendDetailPage.jsx` |
| **Upload Size** | 800 × 500 px |
| **Aspect Ratio** | 8:5 (16:10) |
| **Display Size** | `maxWidth:800px; width:100%; height:auto` |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 200 KB |
| **Cloudinary Transform** | `w_800,q_auto,f_auto` |

### Trend Thumbnail

| Property | Value |
|---|---|
| **Used In** | `TrendsPage.jsx` grid |
| **Upload Size** | 313 × 400 px |
| **Aspect Ratio** | 313:400 |
| **Display Size** | LazyImage 313×400. Rendered ~290–313px wide |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 120 KB |
| **Cloudinary Transform** | `w_313,q_auto,f_auto` |

---

## 7. Categories

### Category Image (card / banner / hero)

| Property | Value |
|---|---|
| **Status** | **Not Displayed** |
| **Used In** | Nowhere — category images exist in DB schema (`imageUrl`) but frontend never renders them. Categories are text-only labels/filters. |
| **Upload Size** | N/A |
| **Aspect Ratio** | N/A |
| **Display Size** | N/A |
| **Object Fit** | N/A |
| **Format** | N/A |
| **Max File Size** | N/A |
| **Cloudinary Transform** | N/A |

---

## 8. Header & Menu

### Site Logo

| Property | Value |
|---|---|
| **Used In** | `Header.jsx` — `#header .header_top .logo` |
| **Upload Size** | 230 × 115 px |
| **Aspect Ratio** | 2:1 |
| **Display Size** | Logo container 230px. Img `width:75%` → ~172px. CSS `aspect-ratio:230/115` |
| **Object Fit** | `contain` |
| **Format** | SVG |
| **Max File Size** | < 20 KB |
| **Cloudinary Transform** | N/A (self-hosted SVG: `/images/topLogo.svg`) |

### Menu Brand Image

| Property | Value |
|---|---|
| **Used In** | `Header.jsx` — `column.brandImages[]` |
| **Upload Size** | 150 × 150 px |
| **Aspect Ratio** | 1:1 |
| **Display Size** | Variable; CSS `float:left` |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 50 KB |
| **Cloudinary Transform** | Raw URL (no transform applied) |

### Menu Brand Logo

| Property | Value |
|---|---|
| **Used In** | `Header.jsx` — `column.brandLogo` |
| **Upload Size** | 230 × 115 px |
| **Aspect Ratio** | 2:1 |
| **Display Size** | Variable, responsive |
| **Object Fit** | `contain` |
| **Format** | WebP / PNG |
| **Max File Size** | < 50 KB |
| **Cloudinary Transform** | Raw URL (no transform applied) |

### Menu Sport Image

| Property | Value |
|---|---|
| **Used In** | `Header.jsx` — `column.sportImages[]` |
| **Upload Size** | 150 × 150 px |
| **Aspect Ratio** | 1:1 |
| **Display Size** | Variable, responsive |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 50 KB |
| **Cloudinary Transform** | Raw URL (no transform applied) |

### Brand Focus Image

| Property | Value |
|---|---|
| **Used In** | `Header.jsx` — `column.brandImage` |
| **Upload Size** | 300 × 400 px |
| **Aspect Ratio** | 3:4 |
| **Display Size** | Variable, responsive |
| **Object Fit** | `fill` |
| **Format** | WebP |
| **Max File Size** | < 100 KB |
| **Cloudinary Transform** | Raw URL (no transform applied) |

### Menu Background Image

| Property | Value |
|---|---|
| **Used In** | `Header.jsx` — `column.imageUrl` (CSS `background-image`) |
| **Upload Size** | 400 × 500 px |
| **Aspect Ratio** | 4:5 |
| **Display Size** | CSS `background-image: url(...) no-repeat 0 0` |
| **Object Fit** | `cover` (via CSS) |
| **Format** | WebP |
| **Max File Size** | < 100 KB |
| **Cloudinary Transform** | Raw URL (no transform applied) |

### Gift Card Image

| Property | Value |
|---|---|
| **Used In** | `Header.jsx` |
| **Upload Size** | 150 × 150 px |
| **Aspect Ratio** | 1:1 |
| **Display Size** | Variable |
| **Object Fit** | `fill` |
| **Format** | GIF |
| **Max File Size** | < 30 KB |
| **Cloudinary Transform** | N/A (self-hosted GIF: `/images/header_menu_carteKdo.gif`) |

> **Note:** All header menu images (except logo and gift card) use `className="lazyHeader"` with `src="/images/trans.gif"` placeholder and `data-original` attribute for custom lazy loading. None are Cloudinary-optimized.

---

## 9. CMS Pages

### About, Contact, FAQ, Help, Marketplace, MobileApp

| Property | Value |
|---|---|
| **Status** | **All images stripped** |
| **Used In** | `CMSRenderer.jsx` — every CMS-driven page |
| **Upload Size** | N/A |
| **Aspect Ratio** | N/A |
| **Display Size** | N/A |
| **Object Fit** | N/A |
| **Format** | N/A |
| **Max File Size** | N/A |
| **Cloudinary Transform** | N/A |

> **Note:** `CMSRenderer.jsx` uses DOMPurify with a whitelist that **excludes `<img>` tags** (`ALLOWED_TAGS: ['b','i','em','strong','a','p','br','ul','ol','li','span','h2','h3','h4']` — no `img`). Any images in CMS content are sanitized out. Contact page is a pure text form.

---

## 10. Listing Pages

### Subcategory Banner

| Property | Value |
|---|---|
| **Used In** | All 14 listing pages (Women, Men, Category, Bags, Beauty, etc.) |
| **Upload Size** | 1200 × 200 px |
| **Aspect Ratio** | 6:1 |
| **Display Size** | 100% width |
| **Object Fit** | `fill` |
| **Format** | JPG |
| **Max File Size** | < 100 KB |
| **Cloudinary Transform** | N/A (self-hosted `/images/sban-201---20260507.jpg`) |

### Bottom Promotion Link

| Property | Value |
|---|---|
| **Used In** | All 14 listing pages — `.cust_bottom_link` |
| **Upload Size** | 1200 × 200 px |
| **Aspect Ratio** | 6:1 |
| **Display Size** | 100% width |
| **Object Fit** | `fill` |
| **Format** | JPG |
| **Max File Size** | < 100 KB |
| **Cloudinary Transform** | N/A (self-hosted `/images/opeBottom_news.jpg`) |

---

## 11. Registration / Login

### Blue Dot Status Indicator

| Property | Value |
|---|---|
| **Used In** | `RegisterPage.jsx` — 14 instances per form field |
| **Upload Size** | 16 × 16 px |
| **Aspect Ratio** | 1:1 |
| **Display Size** | Natural size; visibility toggled via CSS |
| **Object Fit** | `fill` |
| **Format** | PNG |
| **Max File Size** | < 2 KB |
| **Cloudinary Transform** | N/A (self-hosted `/images/bluePoint.png`) |

### Arrow Icon

| Property | Value |
|---|---|
| **Used In** | `RegisterPage.jsx` |
| **Upload Size** | 16 × 16 px |
| **Aspect Ratio** | 1:1 |
| **Display Size** | Inline |
| **Object Fit** | `fill` |
| **Format** | GIF |
| **Max File Size** | < 2 KB |
| **Cloudinary Transform** | N/A (self-hosted `/images/arrowRight_grey.gif`) |

### Google Sign-In Button

| Property | Value |
|---|---|
| **Used In** | `RegisterPage.jsx`, `LoginPage.jsx` |
| **Upload Size** | 191 × 46 px |
| **Aspect Ratio** | 191:46 |
| **Display Size** | Natural size (inline) |
| **Object Fit** | `fill` |
| **Format** | PNG |
| **Max File Size** | < 10 KB |
| **Cloudinary Transform** | N/A (self-hosted `/images/btn_google_signin_dark_normal_web.png`) |

---

## 12. User / Review

### User Avatar

| Property | Value |
|---|---|
| **Status** | **Not Implemented** |
| **Notes** | No avatar anywhere — account page, header, sidebar all text-only |

### Review Avatar

| Property | Value |
|---|---|
| **Status** | **Not Implemented** |
| **Notes** | Reviews show `r.User?.firstName || 'Anonymous'` — no image |

### Default Avatar

| Property | Value |
|---|---|
| **Status** | **Not Implemented** |
| **Notes** | No fallback avatar image exists in the codebase |

---

## 13. Placeholder / Utility

### Transparent GIF (Lazy Load Placeholder)

| Property | Value |
|---|---|
| **Used In** | `LazyImage.jsx` — initial `src` before IntersectionObserver triggers |
| **Upload Size** | 1 × 1 px |
| **Aspect Ratio** | 1:1 |
| **Display Size** | Hidden placeholder (replaced once loaded) |
| **Object Fit** | N/A |
| **Format** | GIF |
| **Max File Size** | < 1 KB |
| **Cloudinary Transform** | N/A (self-hosted `/images/trans.gif`) |

### Brand Logo Fallback

| Property | Value |
|---|---|
| **Used In** | `ProductDetailPage.jsx` — when `product.brandLogo` is null |
| **Upload Size** | ~16 × 16 px |
| **Aspect Ratio** | 1:1 |
| **Display Size** | Inline fallback |
| **Object Fit** | `fill` |
| **Format** | PNG |
| **Max File Size** | < 2 KB |
| **Cloudinary Transform** | N/A (self-hosted `/images/fallback.png`) |

---

## 14. Admin Panel — Upload Fields

### Product Images (File Upload)

| Property | Value |
|---|---|
| **Used In** | `ProductFormPage.jsx` — `<input type="file" accept="image/*" multiple>` |
| **Upload Size** | 800 × 1000 px per image |
| **Aspect Ratio** | 4:5 |
| **Display Size** | Admin preview: 80×80 thumbnails, `object-fit:cover` |
| **Object Fit** | `cover` |
| **Format** | WebP |
| **Max File Size** | < 200 KB per image (server limit: 10 MB via multer) |
| **Cloudinary Transform (Upload)** | `w_1200,c_limit,q_auto,f_auto` |
| **Cloudinary Transform (Frontend)** | `w_400,q_auto,f_auto` (on product detail) |
| **Max Images** | Unlimited (array via `multiple`) |

### Banner Image (Text URL)

| Property | Value |
|---|---|
| **Used In** | `BannersPage.jsx` — plain `<input>` text field |
| **Upload Size** | 1920 × 700 px (desktop), 800 × 600 px (mobile) |
| **Aspect Ratio** | ~16:5 (desktop), 4:3 (mobile) |
| **Display Size** | No preview — checkmark only in table |
| **Object Fit** | N/A |
| **Format** | WebP |
| **Max File Size** | < 400 KB |
| **Cloudinary Transform** | Admin pastes URL manually |

### Home Brand Image (Text URL)

| Property | Value |
|---|---|
| **Used In** | `HomeBrandsPage.jsx` — plain `<input>` text field |
| **Upload Size** | 640 × 310 px |
| **Aspect Ratio** | ~64:31 |
| **Display Size** | No preview — checkmark only in table |
| **Object Fit** | N/A |
| **Format** | WebP |
| **Max File Size** | < 100 KB |
| **Cloudinary Transform** | Admin pastes URL manually |

### Influencer Image (Text URL)

| Property | Value |
|---|---|
| **Used In** | `InfluencersPage.jsx` — plain `<input>` text field |
| **Upload Size** | 450 × 600 px |
| **Aspect Ratio** | 3:4 |
| **Display Size** | No preview — checkmark only in table |
| **Object Fit** | N/A |
| **Format** | WebP |
| **Max File Size** | < 150 KB |
| **Cloudinary Transform** | Admin pastes URL manually |

### Trend Image (Text URL)

| Property | Value |
|---|---|
| **Used In** | `TrendsPage.jsx` — plain `<input>` text field |
| **Upload Size** | 800 × 500 px |
| **Aspect Ratio** | 8:5 |
| **Display Size** | No preview — checkmark only in table |
| **Object Fit** | N/A |
| **Format** | WebP |
| **Max File Size** | < 200 KB |
| **Cloudinary Transform** | Admin pastes URL manually |

### Brand Images (Missing from Admin UI)

| Property | Value |
|---|---|
| **Used In** | Not rendered — `client/src/admin/pages/BrandsPage.jsx` has **no image fields** |
| **Zoo Schema Defines** | `logoUrl` (max 500), `heroImage` (max 500), `image` (max 500) |
| **Status** | **Missing from admin form** — schema exists but UI doesn't render inputs |
| **Severity** | **High** — admins cannot upload/edit brand images |

### Category Image (Missing from Admin UI)

| Property | Value |
|---|---|
| **Used In** | Not rendered — `client/src/admin/pages/CategoriesPage.jsx` has **no image field** |
| **Zoo Schema Defines** | `imageUrl` (max 500) |
| **Status** | **Missing from admin form** — schema exists but UI doesn't render input |
| **Severity** | **High** — admins cannot upload/edit category images |

### CMS Images

| Property | Value |
|---|---|
| **Status** | Not applicable — DOMPurify strips `<img>` tags from CMS content |
| **Notes** | CMS pages are pure text by design |

### Gift Card Image / Notification Image

| Property | Value |
|---|---|
| **Status** | Not implemented — no upload UI, no display in frontend |

---

## Server Upload Constraints

| Setting | Value |
|---|---|
| **Max File Size** | 10 MB (via multer `limits: { fileSize: 10 * 1024 * 1024 }`) |
| **Allowed MIME Types** | `image/jpeg`, `image/png`, `image/webp`, `image/gif` |
| **Upload Endpoint** | `POST /api/admin/upload` (single) / `POST /api/admin/upload/multiple` (up to 20 files) |
| **Cloudinary Upload Transform** | `width: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto'` |
| **Upload Folder** | `family-spirit` (env: `CLOUDINARY_FOLDER`) |

---

## 15. Issues Found

| # | Issue | Severity | Files Affected |
|---|---|---|---|
| 1 | Product thumbnails not Cloudinary-optimized — raw URLs served at full resolution | Medium | `ProductDetailPage.jsx:286` |
| 2 | Related / recently viewed pass no width to LazyImage — Cloudinary delivers full-resolution images | Medium | `ProductDetailPage.jsx:476`, `LastViewedCarousel.jsx` |
| 3 | Other colours carousel has no width transform — `q_auto,f_auto` only | Low | `ProductDetailPage.jsx:319` |
| 4 | Brand logo in admin form has no UI fields — schema defines `logoUrl`, `heroImage`, `image` but form doesn't render them | **High** | `client/src/admin/pages/BrandsPage.jsx` |
| 5 | Category image in admin form has no UI field — schema defines `imageUrl` but form doesn't render it | **High** | `client/src/admin/pages/CategoriesPage.jsx` |
| 6 | Zoom overlay (CSS) has no React implementation — cursor shows `zoom-in` but clicking does nothing | Low | `ProductDetailPage.jsx` |
| 7 | User avatar / review avatar not implemented anywhere — no profile image support | Low | Entire app |
| 8 | All header menu images are raw Cloudinary URLs — no transforms applied | Low | `Header.jsx` |
| 9 | Color swatches use same image for every color — `product.image` repeated regardless of color | Low | `ProductCard.jsx:82` |
