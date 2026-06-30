const CACHE_NAME = 'family-spirit-v2'
const API_CACHE = 'family-spirit-api-v2'
const STATIC_CACHE = 'family-spirit-static-v2'
const IMAGE_CACHE = 'family-spirit-images-v2'

const CLOUDINARY_HOST = 'res.cloudinary.com'
const API_HOSTS = ['localhost:3001', '127.0.0.1:3001']

const OFFLINE_URL = '/offline.html'

const PRECACHE_URLS = [
  OFFLINE_URL,
  '/manifest.json',
  '/robots.txt',
  '/images/topLogo.svg',
  '/images/apple-touch-icon.png',
  '/images/favicon-32x32.png',
  '/images/favicon-16x16.png',
  '/pwa-icons/icon-192x192.png',
  '/pwa-icons/icon-512x512.png',
  '/css/styles_desktop_SP-20260612.css',
  '/css/css_desktop_SP_wo-20260612.css',
  '/css/responsive_SP-20260612.css',
  '/css/home_SP-20260612.css',
]

/* ─── Install: precache critical assets ─── */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS)
    }).then(() => {
      return self.skipWaiting()
    })
  )
})

/* ─── Activate: clean old caches ─── */
self.addEventListener('activate', (event) => {
  const expectedCaches = [CACHE_NAME, API_CACHE, STATIC_CACHE, IMAGE_CACHE]
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => !expectedCaches.includes(key))
          .map((key) => caches.delete(key))
      )
    }).then(() => {
      return self.clients.claim()
    })
  )
})

/* ─── Helpers ─── */
function isApiRequest(url) {
  return API_HOSTS.some((host) => url.host === host && url.pathname.startsWith('/api/'))
}

function isCloudinaryImage(url) {
  return url.host === CLOUDINARY_HOST
}

function isStaticAsset(url) {
  const path = url.pathname
  return (
    path.startsWith('/assets/') ||
    path.startsWith('/css/') ||
    path.startsWith('/js/') ||
    path.startsWith('/images/') ||
    path.startsWith('/pwa-icons/') ||
    path.endsWith('.svg') ||
    path.endsWith('.woff2') ||
    path.endsWith('.woff') ||
    path.endsWith('.ttf') ||
    path === '/' ||
    path.startsWith('/src/') ||
    /\.(js|css|png|jpg|jpeg|gif|webp|svg|ico)$/i.test(path)
  )
}

function isNavigationRequest(request) {
  return request.mode === 'navigate'
}

/* ─── Fetch strategy ─── */
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)

  /* ── Cloudinary images: cache-first ── */
  if (isCloudinaryImage(url)) {
    event.respondWith(cacheFirst(event.request, IMAGE_CACHE))
    return
  }

  /* ── API requests: network-first with cache fallback ── */
  if (isApiRequest(url)) {
    event.respondWith(networkFirst(event.request, API_CACHE, 60))
    return
  }

  /* ── Navigation: network-first, fallback to offline page ── */
  if (isNavigationRequest(event.request)) {
    event.respondWith(
      networkFirst(event.request, CACHE_NAME).catch(() => {
        return caches.match(OFFLINE_URL)
      })
    )
    return
  }

  /* ── Static assets (Vite-built): cache-first ── */
  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(event.request, STATIC_CACHE))
    return
  }

  /* ── Everything else: network-first ── */
  event.respondWith(
    networkFirst(event.request, CACHE_NAME)
  )
})

/* ─── Cache strategies ─── */

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request)
  if (cached) return cached

  try {
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(cacheName)
      cache.put(request, response.clone())
    }
    return response
  } catch (err) {
    return caches.match(OFFLINE_URL)
  }
}

async function networkFirst(request, cacheName, ttlSeconds) {
  try {
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(cacheName)
      const headers = new Headers(response.headers)
      headers.append('sw-cached-at', Date.now().toString())
      const cacheResponse = new Response(response.clone().body, { status: response.status, statusText: response.statusText, headers })
      cache.put(request, cacheResponse)
    }
    return response
  } catch (err) {
    const cached = await caches.match(request)
    if (cached) {
      if (ttlSeconds) {
        const cachedAt = cached.headers.get('sw-cached-at')
        if (cachedAt && (Date.now() - parseInt(cachedAt, 10)) / 1000 > ttlSeconds) {
          return caches.match(OFFLINE_URL)
        }
      }
      return cached
    }
    return caches.match(OFFLINE_URL)
  }
}
