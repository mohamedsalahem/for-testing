# Phase 4 — Authentication Improvements

## Deliverables

1. [Authentication Audit](#1-authentication-audit)
2. [Fixed Flow Report](#2-fixed-flow-report)
3. [Verification Steps](#3-verification-steps)

---

## 1. Authentication Audit

### Current State

| Aspect | Status |
|--------|--------|
| Email/password login | Working |
| Registration | Working |
| Google Sign-In (backend) | **Disabled** — `GOOGLE_CLIENT_ID` not set in `.env` |
| Google Sign-In (frontend) | **Hidden** — button not rendered when `VITE_GOOGLE_CLIENT_ID` absent |
| Refresh token flow | Working |
| JWT expiry detection | Working |
| Auto-logout on expiry | Working |
| Rate limiting (20/15min) | Configured on `/api/auth` |
| CSRF protection | Active on all mutation endpoints |

### Issues Found & Fixed

| # | Severity | Issue | File | Fix |
|---|----------|-------|------|-----|
| 1 | **Critical** | `GOOGLE_CLIENT_ID` not set in `server/.env` — audience verification silently skipped; any valid Google JWT from any app would pass auth | `server/src/services/auth.service.js:159-160` | Made audience check **required** — server now throws `501 Not Implemented` if `GOOGLE_CLIENT_ID` is missing |
| 2 | **Critical** | Google button image `btn_google_signin_dark_normal_web.png` existed only in `references/` — 404 in production | `client/public/images/` | Copied image file to `client/public/images/` |
| 3 | **High** | `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` not documented as uncommented env vars | `server/.env.example`, `client/.env.example` | Uncommented `GOOGLE_CLIENT_ID` in server example; created `client/.env.example` |
| 4 | **Medium** | No startup validation — server starts silently without warning that Google auth is unconfigured | `server/src/app.js:3-8` | Added `console.warn` at startup when `GOOGLE_CLIENT_ID` is missing |
| 5 | **Medium** | Google login button always rendered even when GSI is unconfigured — user sees error on click | `LoginPage.jsx:197-207`, `RegisterPage.jsx:623-632` | Wrapped Google section in `{GOOGLE_CLIENT_ID && (...)}` — button hidden when not configured |
| 6 | **Medium** | `apiFetch` threw errors without HTTP status code — error handlers couldn't differentiate 401 vs 409 vs 429 vs network | `client/src/api/client.js:125-131` | Added `err.status` to thrown errors |
| 7 | **Low** | Login error messages were generic — no differentiation between network error, invalid credentials, rate limit | `LoginPage.jsx:111-125` | Granular error handling: network vs 401 vs 429 vs fallback |
| 8 | **Low** | Registration error messages were generic — same issue | `RegisterPage.jsx:279-284` | Granular error handling: network vs 409 vs 429 vs fallback |
| 9 | **Low** | Legacy `tokeninfo` endpoint being used (still works but Google recommends v3) | `server/src/services/auth.service.js:152` | Updated to `https://www.googleapis.com/oauth2/v3/tokeninfo?id_token=` |
| 10 | **Info** | No `client/.env.example` existed | — | Created with `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`, `VITE_SITE_URL` docs |

---

## 2. Fixed Flow Report

### Google Sign-In Flow (When Configured)

```
Start
  ├── Server starts: GOOGLE_CLIENT_ID present → no warning
  ├── Client loads: VITE_GOOGLE_CLIENT_ID present → Google section rendered
  │
  ├── User clicks "Sign in with Google"
  │   └── GSI script loaded from accounts.google.com
  │   └── Google One Tap prompt shown
  │   └── User selects account → GSI callback receives credential JWT
  │   └── POST /api/auth/google { credential }
  │       ├── CSRF: Content-Type = application/json ✓
  │       ├── Rate limit: within 20/15min ✓
  │       ├── Zod: credential field present ✓
  │       └── auth.service.googleLogin():
  │           ├── GOOGLE_CLIENT_ID check: present ✓
  │           ├── fetch(v3/tokeninfo) → 200 ✓
  │           ├── aud check: matches GOOGLE_CLIENT_ID ✓
  │           ├── email check: present ✓
  │           ├── Find user by googleId or email
  │           │   ├── Existing user? → link googleId
  │           │   └── New user? → create
  │           ├── Merge guest cart if applicable
  │           └── Return { token, refreshToken, user }
  │
  └── Success → store tokens → SET_USER/SET_TOKEN → navigate
```

### Google Sign-In Flow (When NOT Configured)

```
Start
  ├── Server starts: GOOGLE_CLIENT_ID missing → console.warn shown
  ├── Client loads: VITE_GOOGLE_CLIENT_ID missing → Google section hidden
  ├── User never sees Google sign-in option
  └── Email/password login is the only option
```

### Login Error Handling Matrix

| Condition | Error Message Shown |
|-----------|-------------------|
| Network down | "Unable to connect. Please check your internet connection and try again." |
| Invalid credentials (401) | "Invalid email or password." |
| Rate limited (429) | "Too many attempts. Please wait a moment before trying again." |
| Other server error | Server error message (or fallback) |

### Registration Error Handling Matrix

| Condition | Error Message Shown |
|-----------|-------------------|
| Network down | "Unable to connect. Please check your internet connection and try again." |
| Email already taken (409) | "This email address is already registered." |
| Rate limited (429) | "Too many attempts. Please wait a moment before trying again." |
| Other server error | Server error message (or fallback) |

---

## 3. Verification Steps

### Prerequisites
- Server running (`cd server && npm start`)
- Client running (`cd client && npm run dev`)
- A valid Google OAuth 2.0 Client ID (for full test)

### Test 1: Startup Warning
```sh
cd server && npm start
# Expected output includes:
# [WARN] GOOGLE_CLIENT_ID not set. Google sign-in will be disabled.
```

### Test 2: Google Button Hidden When Unconfigured
1. Open `http://localhost:5173/login`
2. **Expected:** No "Log in or create an account with:" section visible
3. Open `http://localhost:5173/register`
4. **Expected:** Same — Google section absent

### Test 3: Google Button Visible When Configured
1. Set `GOOGLE_CLIENT_ID` in `server/.env`
2. Set `VITE_GOOGLE_CLIENT_ID` in `client/.env`
3. Restart both server and client
4. Open `http://localhost:5173/login`
5. **Expected:** Google sign-in button visible; clicking it triggers One Tap

### Test 4: Login Error — Invalid Credentials
1. Open `http://localhost:5173/login`
2. Enter wrong email/password
3. Click "Sign in"
4. **Expected:** Red error: "Invalid email or password."

### Test 5: Login Error — Empty Fields
1. Open `http://localhost:5173/login`
2. Leave email empty, click "Sign in"
3. **Expected:** "Please enter your email address."

### Test 6: Registration Error — Duplicate Email
1. Register an account with email `test@example.com`
2. Try registering again with same email
3. **Expected:** "This email address is already registered."

### Test 7: Auth Error — err.status Propagation
```js
// In browser console:
fetch('http://localhost:3001/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'bad@email.com', password: 'wrong' }),
}).then(r => r.json()).then(console.log)
// Expected: { error: "Invalid email or password" }
// The error object thrown by apiFetch should have .status = 401
```

### Test 8: Successful Login
1. Register an account
2. Log out
3. Log in with registered credentials
4. **Expected:** Redirected to `/account`, user name shown

### Test 9: Google Auth Endpoint Returns 501 When Unconfigured
```sh
curl -X POST http://localhost:3001/api/auth/google \
  -H "Content-Type: application/json" \
  -d '{"credential":"any-token"}'
# Expected: 501 { "error": "Google sign-in is not configured on this server" }
```

### Test 10: Build
```sh
cd client && npm run build
# Expected: ✓ built in ~1.3s, 0 errors
```
