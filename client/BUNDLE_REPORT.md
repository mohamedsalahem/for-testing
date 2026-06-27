# Bundle Analysis Report

Generated: 2026-06-25
Tool: `rollup-plugin-visualizer` (stats at `dist/stats.html`)
Build: `npm run analyze` (opens interactive treemap)

---

## Bundle Overview

| Metric | Value |
|--------|-------|
| Total JS (uncompressed) | ~550 kB |
| Total JS (gzip) | ~167 kB |
| Number of chunks | 64 |
| Largest chunk | `vendor-react` 201.85 kB (63.67 kB gzip) |
| App entry chunk | `index` 88.15 kB (13.98 kB gzip) |

---

## Chunk Breakdown

### Vendor Chunks

| Chunk | Size | Gzip | Contents |
|-------|------|------|----------|
| `vendor-react-s-xkcYs2` | 201.85 kB | 63.67 kB | React 19, React DOM |
| `vendor-router-C1SJvf4p` | 42.18 kB | 15.07 kB | react-router-dom v7 |
| `vendor-dompurify-DY32g7DN` | 26.10 kB | 10.27 kB | DOMPurify |
| `vendor-DQKltxoB` | 4.36 kB | 1.92 kB | Other node_modules |

### App Shell (eagerly loaded)

| Chunk | Size | Gzip | Contents |
|-------|------|------|----------|
| `index-Dv47yR2X` | 88.15 kB | 13.98 kB | App.jsx, Layout, AppProvider, Header, Footer, SideMenu, SEOHead, ErrorBoundary, ProtectedRoute, CSS imports |

### Largest Page Chunks (lazy loaded)

| Chunk | Size | Gzip | Page |
|-------|------|------|------|
| `RegisterPage-CmOUiQ4O` | 17.68 kB | 4.59 kB | /register |
| `ProductDetailPage-DV1GEPza` | 13.12 kB | 3.63 kB | /products/:slug |
| `AccountPage-C7PdU7HJ` | 10.13 kB | 2.83 kB | /account |
| `HomePage-BBYTuKtk` | 8.31 kB | 2.27 kB | / |
| `CheckoutPage-5OvxNmgl` | 6.65 kB | 2.04 kB | /checkout |
| `OrderDetailPage-BpC2fxQt` | 5.95 kB | 1.98 kB | /orders/:id |
| `CartPage-B9F5_qEk` | 5.60 kB | 1.81 kB | /cart |
| `CategoryPage-wIllHZ5l` | 5.52 kB | 1.90 kB | /:gender/:subcategory |

### Shared Component Chunks

| Chunk | Size | Gzip | Contents |
|-------|------|------|----------|
| `ActiveFilters-AjHNLmF8` | 21.30 kB | 7.11 kB | HorizontalFilters, AdvancedFilters |
| `LazyImage-Bj_mipY0` | 1.84 kB | 1.00 kB | LazyImage component |
| `ProductCard-ClItqnAs` | 4.32 kB | 1.31 kB | ProductCard component |
| `Pagination-DR3oSS0h` | 1.50 kB | 0.55 kB | Pagination component |
| `ErrorState-DwsmPoX5` | 0.43 kB | 0.27 kB | LoadingState + ErrorState |

---

## Code Splitting Strategy

### Route-based (React.lazy + Suspense)
All 48 page components are lazy-loaded. Each page becomes its own separate chunk that loads only when the route is visited.

### Vendor splitting (manualChunks)
- `vendor-react`: React + ReactDOM (largest vendor, cached aggressively)
- `vendor-router`: react-router-dom (changes infrequently)
- `vendor-dompurify`: DOMPurify (used only in Contact/Sponsor pages)
- `vendor`: Everything else from node_modules

---

## Recommendations

### High Priority

1. **Reduce `vendor-react` chunk (201 kB)**
   - React 19 with JSX transform is inherently large
   - Consider CDN delivery or Service Worker caching for this chunk
   - Set a long `Cache-Control: max-age=31536000, immutable` on vendor chunks

2. **Reduce `index` app shell (88 kB)**
   - Investigate whether Layout/Header/Footer can be further tree-shaken
   - Consider lazy-loading the footer (not needed above the fold)
   - Extract SideMenu into its own chunk (only open on nav hover)

3. **Reduce `ActiveFilters` shared chunk (21.30 kB)**
   - This is shared by all listing pages; consider if AdvancedFilters can be split further
   - Heavy filter logic could be deferred with `useDeferredValue`

### Medium Priority

4. **RegisterPage (17.68 kB) is the largest page chunk**
   - Contains form validation, Google Sign-In integration, country selector
   - Consider lazy-loading country list data rather than bundling it

5. **Shared component deduplication**
   - Several listing pages (WomenPage, MenPage, CategoryPage, etc.) share identical product-grid logic but each includes a copy of the HorizontalFilters code
   - Further extraction of shared listing page logic could reduce duplication

6. **Static pages (LegalMentionsPage, AboutPage, etc. at ~1.7 kB each)**
   - These are very small — 15 static pages totaling ~27 kB
   - Consider inlining them into a single chunk to reduce HTTP requests

---

## How to Run

```sh
cd client
npm run analyze   # builds + opens interactive treemap in browser
```

The treemap at `dist/stats.html` shows exact module-level composition of each chunk.
