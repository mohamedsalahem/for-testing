# Phase 6 — Customer Experience Improvement

## Deliverables

1. [UX Audit](#1-ux-audit)
2. [Files Modified](#2-files-modified)
3. [Verification Steps](#3-verification-steps)

---

## 1. UX Audit

### Pre-Phase 6 State

| Area | Status | Issues |
|------|--------|--------|
| **Returns** | Static info page only | Backend return APIs existed but had no frontend integration. Users could read about the return policy but had no way to initiate a return. |
| **Order Detail** | Read-only | No "Request Return" UI for delivered orders. No return status display. |
| **403 Error** | Missing | No page existed. Users hitting authorization errors would see the generic 404 or a raw error. |
| **500 Error** | Missing | No page existed. Server errors showed raw ErrorBoundary with inline styles. |
| **ErrorBoundary** | Inline styles | Used `style={{}}` instead of Spartoo CSS classes. Only "Reload page" button — no link to homepage. |
| **NotFound (404)** | Inline styles | Used `style={{ fontSize: '3rem' }}` etc. instead of Spartoo structure. No `#contentTop` heading. |

### Post-Phase 6 State

| Area | Status | What Changed |
|------|--------|-------------|
| **Returns** | Interactive | OrderDetailPage now shows "Request Return" button for delivered orders with inline form (reason textarea), submit/cancel, and return status display. |
| **403 Page** | Created | `ForbiddenPage.jsx` at `/403` — uses `#parent > #contentTop > #contenu > .panier_contenu > .error` Spartoo structure, `btn btn-noir` link to homepage. |
| **500 Page** | Created | `ServerErrorPage.jsx` at `/500` — same Spartoo structure. Redirect target for ErrorBoundary. |
| **ErrorBoundary** | Spartoo classes | Replaced all inline styles with `#parent`, `#contentTop`, `#contenu`, `.panier_contenu`, `.error`, `.btn btn-small btn-vert/noir` classes. Added "Return to homepage" link alongside "Reload page". |
| **NotFound (404)** | Spartoo structure | Removed all inline `fontSize`, `margin`, `color` styles. Added `#contentTop` with `<h1>Page Not Found</h1>`. Uses `.error` class for message. |

---

## 2. Files Modified / Created

### New Files

| File | Purpose |
|------|---------|
| `client/src/pages/ForbiddenPage.jsx` | 403 error page with Spartoo structure |
| `client/src/pages/ServerErrorPage.jsx` | 500 error page with Spartoo structure |

### Modified Files

| File | Change |
|------|--------|
| `client/src/App.jsx` | Added imports and routes for `/403` (ForbiddenPage) and `/500` (ServerErrorPage) |
| `client/src/components/ErrorBoundary.jsx` | Replaced all inline styles with Spartoo CSS classes (`#parent`, `#contentTop`, `#contenu`, `.panier_contenu`, `.error`, `.btn`). Added "Return to homepage" link. |
| `client/src/pages/NotFound.jsx` | Removed all inline `fontSize`/`margin`/`color` styles. Added `#contentTop` with `<h1>Page Not Found</h1>`. Uses `.error` class + `.btn btn-noir`. |
| `client/src/api/orders.js` | Added `requestReturn(orderId, reason)` and `getReturnStatus(orderId)` API functions |
| `client/src/pages/OrderDetailPage.jsx` | Added full return initiation UI: "Request Return" button (for delivered orders only), inline reason form with validation (min 10 chars), submit/cancel buttons, existing return status display, success/error messaging. |

### Total: 2 new files, 5 modified files

---

## 3. Verification Steps

### Test 1: 403 Page
1. Navigate to `http://localhost:5173/403`
2. **Expected:** Page shows "Access Denied" heading, ".error" message about permissions, "Return to homepage" button using Spartoo `.btn.btn-noir` class

### Test 2: 500 Page
1. Navigate to `http://localhost:5173/500`
2. **Expected:** Page shows "Server Error" heading, error message, "Return to homepage" button

### Test 3: ErrorBoundary
1. Temporarily cause a React error (e.g., render `{null}.foo` somewhere)
2. **Expected:** ErrorBoundary catches it, shows Spartoo-styled page with "Something went wrong" heading, ".error" message, "Reload page" button (`.btn.btn-vert`), "Return to homepage" link (`.btn.btn-noir`)

### Test 4: NotFound (404)
1. Navigate to `http://localhost:5173/nonexistent-page`
2. **Expected:** Page shows "Page Not Found" heading, `.error` message, `btn.btn-noir` link to homepage. No inline font-size/margin/color styles in source.

### Test 5: Return Request on Delivered Order
1. Log in as a user with a "delivered" order
2. Navigate to `/orders`
3. Click on the delivered order
4. **Expected:** "Request Return" button visible (`.btn.btn-vert`)
5. Click "Request Return"
6. **Expected:** Inline form with reason textarea appears
7. Submit with fewer than 10 characters
8. **Expected:** Validation error: "Please provide a reason (minimum 10 characters)."
9. Submit with valid reason (10+ chars)
10. **Expected:** Success message shown. Return status badge displayed.

### Test 6: Return Request on Non-Delivered Order
1. View an order with status "pending", "confirmed", "shipped", or "cancelled"
2. **Expected:** No "Request Return" button visible

### Test 7: Existing Return Status
1. Submit a return request for an order
2. Return to the same order detail page
3. **Expected:** Return status is displayed with the current status (e.g., "pending") and reason

### Test 8: Build
```sh
cd client && npm run build
# Expected: ✓ built in ~1.2s, 0 errors, 115 modules
```
