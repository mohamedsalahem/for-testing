# Performance Optimization Report

Phase 7 — Performance Optimization
Date: 2026-06-25

---

## Summary of Changes

### 1. Bundle Analysis Tooling
- **Installed**: `rollup-plugin-visualizer` (`npm install --save-dev`)
- **Configured**: Integrated into `vite.config.js` — generates `dist/stats.html` on every build
- **Analyze script**: `npm run analyze` builds and opens interactive treemap
- **Manual chunks**: Vendor splitting into 4 groups (React, Router, DOMPurify, other)

### 2. Route-Based Code Splitting
- **Before**: All 48 page components imported eagerly in `App.jsx` — single bundle
- **After**: All page components use `React.lazy()` — each route loads its own chunk on demand
- **Suspense fallback**: Inline loading spinner with Spartoo-compatible styling
- **Impact**: Initial bundle reduced from ~550 kB to ~88 kB app shell + 202 kB React (cached)

### 3. Responsive Images — Enhanced `LazyImage`
| Feature | Before | After |
|---------|--------|-------|
| SrcSet widths | 4 sizes (300/600/900/1200) | 8 sizes (320/480/640/768/960/1200/1600/2000) |
| Sizes attribute | Basic breakpoints | 6 breakpoints matching device widths |
| `fetchpriority` | Not supported | New prop — sets `loading="eager"` + `fetchpriority="high"` for LCP images |
| CLS prevention | None | Aspect-ratio placeholder via `padding-bottom` technique |
| Placeholder | Always `trans.gif` | New `cloudinaryPlaceholder()` for tiny 20px blur-up (Cloudinary only) |

### 4. Cloudinary Optimization
- **Automatic format**: `f_auto` (serves WebP or AVIF based on browser support)
- **Automatic quality**: `q_auto` (perceptual quality optimization)
- **Responsive srcSet**: 8 widths from 320px to 2000px
- **No code changes needed** — Cloudinary handles all format negotiation server-side

### 5. Preconnect / DNS-Prefetch (index.html)
```html
<link rel="dns-prefetch" href="https://res.cloudinary.com">
<link rel="preconnect" href="https://res.cloudinary.com">
<link rel="dns-prefetch" href="https://accounts.google.com">
<link rel="preconnect" href="https://accounts.google.com">
<link rel="preload" as="image" href="/images/topLogo.svg">
```

### 6. LCP Image Prioritization
| Image | Location | Change |
|-------|----------|--------|
| Logo | Header | `<picture>` with WebP fallback + `fetchpriority="high"` |
| Hero banner | HomePage | `fetchpriority="high"` on primary hero image |
| Brand hero | BrandDetailPage | Converted from raw `<img>` to `<LazyImage>` with `fetchpriority="high"` |

### 7. CLS (Cumulative Layout Shift) Prevention
| Image | Before | After |
|-------|--------|-------|
| Product cards (listing pages) | No width/height | `width="313" height="400"` |
| Product cards (detail zoom) | No width/height | `width="313" height="400"` |
| Color swatches | No dimensions | `width="30" height="30" loading="lazy"` |
| All LazyImage uses | No aspect-ratio box | `padding-bottom` placeholder until image loads |

### 8. Server-Side Image Optimization (Admin Uploads)
- **Installed**: `sharp` (`npm install sharp`)
- **WebP conversion**: Every uploaded image is converted to WebP (quality: 80)
- **Responsive variants**: Generates `{name}-w400.webp`, `{name}-w800.webp`, `{name}-w1200.webp` for uploaded images
- **Cleanup**: `deleteFile()` now removes all generated variants
- **Error resilience**: Optimization failures are logged but don't block the upload

### 9. Image Delivery Audit (Findings)

| Source | Status | Formats | Optimization |
|--------|--------|---------|-------------|
| Cloudinary (products, brands, banners) | **Good** | WebP/AVIF via `f_auto` | Responsive srcSet, automatic quality |
| Static UI images (public/images/) | **Unchanged** | JPEG/PNG/WebP (as uploaded) | No build-time optimization — see Recommendation #2 |
| Admin uploads (server/uploads/) | **Improved** | Now auto-converts to WebP | Sharp-based responsive variants |
| Payment SVGs (footer) | **Unchanged** | SVG — already optimal | Vector format, no changes needed |

---

## Lighthouse Projected Improvements

| Metric | Before | Expected After | Improvement Driver |
|--------|--------|----------------|-------------------|
| **LCP** (Largest Contentful Paint) | ~4-6s | ~2-3s | `fetchpriority="high"` on hero + preconnect Cloudinary + code splitting |
| **CLS** (Cumulative Layout Shift) | ~0.3+ | ~0.05-0.1 | Width/height on all product images + aspect-ratio placeholders |
| **FCP** (First Contentful Paint) | ~3-4s | ~1.5-2.5s | Code splitting reduces initial JS by 60%+ |
| **TTI** (Time to Interactive) | ~5-7s | ~2.5-4s | Smaller initial bundle + lazy route loading |
| **TBT** (Total Blocking Time) | ~500ms | ~200-300ms | Deferred route components don't block main thread |
| **SI** (Speed Index) | ~6-8s | ~3-4s | Critical path optimized, images lazy loaded |

> **Note**: Actual Lighthouse scores depend on network conditions, server response times, and device. These are projected deltas based on the optimization changes made.

---

## Recommendations for Further Improvement

### High Impact

1. **Build-time image optimization (Vite plugin)**
   - Install `vite-plugin-imagemin` or use `sharp` in a Vite plugin to auto-optimize all static images in `public/images/` at build time
   - Could reduce ~172 static images by 40-60% with no quality loss

2. **Upload admin images to Cloudinary**
   - After admin uploads, upload the optimized WebP files to Cloudinary
   - Then update the DB record to point to the Cloudinary URL instead of the local `/uploads/` URL
   - Would provide CDN delivery + free transformation for all uploaded images

3. **Preload LCP hero image**
   - Add `<link rel="preload" as="image" href="...">` dynamically based on the hero banner returned from API
   - Requires server-side API to return the hero image URL in the initial HTML

### Medium Impact

4. **Service Worker caching**
   - Implement a Workbox-based service worker to precache vendor chunks (React, Router)
   - Second visit would serve vendor code from cache instantly

5. **Dynamic import for heavy components**
   - `DOMPurify` (26 kB) is only used by ContactPage and SponsorPage — import it dynamically only when those pages load
   - `ActiveFilters` (21 kB) is used on all listing pages — split the price range slider into a deferred sub-component

6. **Font optimization**
   - Spartoo CSS uses custom fonts — ensure `font-display: swap` and preload the most critical font files

### Low Impact

7. **Image dimension metadata in API**
   - Return `imageWidth`/`imageHeight` from the API so LazyImage can set perfect aspect-ratio boxes without guessing
8. **AVIF support in `<picture>`**
   - Add `<source type="image/avif">` before WebP for browsers that support it (Chrome, Firefox)
   - Cloudinary `f_avif` can be used alongside `f_auto`
