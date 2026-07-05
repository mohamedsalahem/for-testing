require('dotenv').config();

const REQUIRED_ENV = ['JWT_SECRET', 'DATABASE_URL']
for (const envVar of REQUIRED_ENV) {
  if (!process.env[envVar]) {
    throw new Error(`${envVar} environment variable is required`)
  }
}

if (!process.env.GOOGLE_CLIENT_ID) {
  console.warn('[WARN] GOOGLE_CLIENT_ID not set. Google sign-in will be disabled.')
}

if (process.env.NODE_ENV !== 'test') {
  const INSECURE_JWT_PLACEHOLDERS = [
    'your-production-jwt-secret-here-change-me',
    'your-production-jwt-secret',
    'changeme',
    'secret',
    'test-secret',
    'test-jwt-secret-do-not-use-in-production',
    'generate-a-secure-random-secret-and-place-it-here',
  ]

  if (INSECURE_JWT_PLACEHOLDERS.includes(process.env.JWT_SECRET.trim().toLowerCase())) {
    console.error(`[FATAL] JWT_SECRET is set to an insecure placeholder value: "${process.env.JWT_SECRET}"`)
    console.error('[FATAL] Generate a cryptographically strong secret and set it in your environment.')
    console.error('[FATAL] Example: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"')
    process.exit(1)
  }
}

process.on('unhandledRejection', (reason, promise) => {
  console.error('[FATAL] Unhandled Promise Rejection:', reason)
})

process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err)
  console.error(err.stack)
  process.exit(1)
})

const express = require('express');
const compression = require('compression');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const rateLimit = require('express-rate-limit');
const zlib = require('zlib');

const { requestId } = require('./middleware/requestId');
const { csrfProtection } = require('./middleware/csrf');
const { createLogger } = require('./utils/logger');
const cache = require('./utils/cache');

const app = express();
const PORT = process.env.PORT || 3001;

app.disable('x-powered-by');
const HSTS_CONFIG = process.env.NODE_ENV === 'production'
  ? {
      maxAge: parseInt(process.env.HSTS_MAX_AGE || '31536000', 10),
      includeSubDomains: process.env.HSTS_INCLUDE_SUBDOMAINS !== 'false',
      preload: process.env.HSTS_PRELOAD === 'true',
    }
  : false

app.use(helmet({
  ...(HSTS_CONFIG && { strictTransportSecurity: HSTS_CONFIG }),
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://accounts.google.com'],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", process.env.CLOUDINARY_BASE_URL || 'https://res.cloudinary.com', 'data:'],
      fontSrc: ["'self'"],
      connectSrc: ["'self'", process.env.CLIENT_URL || 'http://localhost:5173', process.env.CSP_CONNECT_DOMAINS || ''].filter(Boolean),
      frameSrc: ['https://accounts.google.com'],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      workerSrc: ["'self'"],
    },
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(requestId);
const zlibBrotli = zlib.createBrotliCompress ? compression({ filter: (req, res) => { if (req.headers['x-no-compression']) return false; return compression.filter(req, res) }, threshold: 1024 }) : compression()
app.use(zlibBrotli);

app.use((req, res, next) => {
  req.log = createLogger(req)
  next()
})

const CLIENT_URL = process.env.CLIENT_URL
if (CLIENT_URL) {
  app.use(cors({ origin: CLIENT_URL, credentials: true }))
} else if (process.env.NODE_ENV === 'production') {
  console.error('[FATAL] CLIENT_URL environment variable is required in production mode')
  process.exit(1)
} else {
  app.use(cors())
}

const BODY_LIMIT = process.env.BODY_LIMIT || '1mb'
app.use(express.json({ limit: BODY_LIMIT }));
app.use('/api', csrfProtection);
app.use(morgan('short', {
  skip: (req) => req.url === '/api/health',
}))

function createRateLimiter(name, defaultWindowMs, defaultMax) {
  return rateLimit({
    windowMs: parseInt(process.env[`${name}_RATE_LIMIT_WINDOW_MS`] || String(defaultWindowMs), 10),
    max: parseInt(process.env[`${name}_RATE_LIMIT_MAX`] || String(defaultMax), 10),
    message: { error: `Too many ${name.toLowerCase()} requests, please try again later` },
    standardHeaders: true,
    legacyHeaders: false,
  })
}

const authLimiter = createRateLimiter('AUTH', 15 * 60 * 1000, 20)
const generalLimiter = createRateLimiter('GENERAL', 15 * 60 * 1000, 200)
const cartLimiter = createRateLimiter('CART', 15 * 60 * 1000, 100)
const checkoutLimiter = createRateLimiter('CHECKOUT', 15 * 60 * 1000, 30)
const wishlistLimiter = createRateLimiter('WISHLIST', 15 * 60 * 1000, 60)
const adminLimiter = createRateLimiter('ADMIN', 15 * 60 * 1000, 100)

const CACHE_TTL = parseInt(process.env.API_CACHE_TTL_SECONDS || '30', 10)
function apiCache(req, res, next) {
  if (req.method !== 'GET') return next()
  if (res.statusCode >= 400) return next()
  const key = `api:${req.originalUrl}`
  const cached = cache.get(key)
  if (cached !== undefined) {
    res.set('X-Cache', 'HIT')
    return res.json(cached)
  }
  const originalJson = res.json.bind(res)
  res.json = function (body) {
    res.set('Cache-Control', `public, max-age=${CACHE_TTL}`)
    res.set('X-Cache', 'MISS')
    cache.setWithLimit(key, body, CACHE_TTL)
    return originalJson(body)
  }
  next()
}

const { imageUrlValidationMiddleware } = require('./middleware/validateImageUrl');
const { sanitizeInput } = require('./middleware/sanitize');
app.use('/api', imageUrlValidationMiddleware);
app.use('/api', sanitizeInput);

const homeRoutes = require('./routes/home');
const homeController = require('./controllers/home.controller');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const brandRoutes = require('./routes/brands');
const authRoutes = require('./routes/auth');
const cartRoutes = require('./routes/cart');
const checkoutRoutes = require('./routes/checkout');
const wishlistRoutes = require('./routes/wishlist');
const ordersRoutes = require('./routes/orders');
const trendsRoutes = require('./routes/trends');
const couponRoutes = require('./routes/coupon');
const newsletterRoutes = require('./routes/newsletter');
const pageRoutes = require('./routes/page');
const giftCardRoutes = require('./routes/giftcard');
const addressRoutes = require('./routes/address');
const adminRoutes = require('./admin/routes');
const verificationRoutes = require('./routes/verification');
const contactRoutes = require('./routes/contact');
const sponsorRoutes = require('./routes/sponsor');
const uploadRoutes = require('./routes/upload');
const sitemapRoutes = require('./routes/sitemap');
const menuRoutes = require('./routes/menu');
const footerRoutes = require('./routes/footer');
const notificationRoutes = require('./notification/routes/notification.routes');
const invoiceRoutes = require('./routes/invoice');
const newArrivalBannerRoutes = require('./routes/newArrivalBanner');
const prisma = require('./db/prisma');

app.use('/api/auth', authLimiter);
app.use('/uploads', express.static(path.resolve(__dirname, '..', 'uploads'), { maxAge: '7d', etag: true, lastModified: true }));

const cacheStatic = [apiCache]
app.use('/api', generalLimiter);
app.use('/api/cart', cartLimiter);
app.use('/api/checkout', checkoutLimiter);
app.use('/api/wishlist', wishlistLimiter);
app.use('/api/admin', adminLimiter);

app.use('/api/home', cacheStatic, homeRoutes);
app.get('/api/banners', (req, res) => { console.log('ROUTE MATCHED /api/banners'); res.json({test:'banners'}); });
app.get('/api/influencers', (req, res) => { console.log('ROUTE MATCHED /api/influencers'); res.json({test:'influencers'}); });
app.get('/api/home-brands', (req, res) => { console.log('ROUTE MATCHED /api/home-brands'); res.json({test:'home-brands'}); });
app.use('/api/products', productRoutes);
app.use('/api/categories', cacheStatic, categoryRoutes);
app.use('/api/brands', cacheStatic, brandRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/trends', cacheStatic, trendsRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/pages', pageRoutes);
app.use('/api/giftcards', giftCardRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', verificationRoutes);
app.use('/api/sponsor', sponsorRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/menu', cacheStatic, menuRoutes);
app.use('/api/footer', cacheStatic, footerRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api', uploadRoutes);
app.use('/api/new-arrival-banners', cacheStatic, newArrivalBannerRoutes);
app.use('/', sitemapRoutes);

app.get('/api/health', async (req, res) => {
  try {
    await prisma.product.count();
    res.json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    req.log.error('Health check failed: ' + err.message);
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

app.use((err, req, res, next) => {
  const log = createLogger(req)
  const status = err.statusCode || err.status || 500
  const code = err.code || null
  if (status === 500) {
    log.error(err.message + ' - ' + (err.stack || ''))
  } else {
    log.warn(err.message)
  }
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
    code,
  })
})

if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, (err) => {
    if (err) {
      console.error(`Failed to start server on port ${PORT}: ${err.message}`)
      process.exit(1)
    }
    console.log(`Server running on port ${PORT}`);
  })

  function gracefulShutdown(signal) {
    console.log(`\n${signal} received — shutting down gracefully...`)
    server.close(async () => {
      await prisma.$disconnect()
      console.log('Prisma disconnected. Goodbye.')
      process.exit(0)
    })
    const SHUTDOWN_TIMEOUT = parseInt(process.env.SHUTDOWN_TIMEOUT_MS || '10000', 10)
    setTimeout(() => {
      console.error('Forced shutdown after timeout')
      process.exit(1)
    }, SHUTDOWN_TIMEOUT)
  }

  process.on('SIGINT', () => gracefulShutdown('SIGINT'))
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
}

module.exports = app
