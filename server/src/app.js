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
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const rateLimit = require('express-rate-limit');

const { requestId } = require('./middleware/requestId');
const { csrfProtection } = require('./middleware/csrf');
const { createLogger } = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3001;

app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://accounts.google.com'],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'https://res.cloudinary.com', 'data:'],
      fontSrc: ["'self'"],
      connectSrc: ["'self'", process.env.CLIENT_URL || 'http://localhost:5173'],
      frameSrc: ['https://accounts.google.com'],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(requestId);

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

app.use(express.json({ limit: '1mb' }));
app.use('/api', csrfProtection);
app.use(morgan('short', {
  skip: (req) => req.url === '/api/health',
}))

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
})

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
})

const cartLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many cart requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
})

const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Too many checkout requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
})

const wishlistLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: { error: 'Too many wishlist requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
})

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many admin requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
})

const { imageUrlValidationMiddleware } = require('./middleware/validateImageUrl');
const { sanitizeInput } = require('./middleware/sanitize');
app.use('/api', imageUrlValidationMiddleware);
app.use('/api', sanitizeInput);

const homeRoutes = require('./routes/home');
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
const adminRoutes = require('./routes/admin');
const verificationRoutes = require('./routes/verification');
const contactRoutes = require('./routes/contact');
const uploadRoutes = require('./routes/upload');
const sitemapRoutes = require('./routes/sitemap');
const prisma = require('./db/prisma');

app.use('/api/auth', authLimiter);
app.use('/uploads', express.static(path.resolve(__dirname, '..', 'uploads')));

app.use('/api', generalLimiter);
app.use('/api/cart', cartLimiter);
app.use('/api/checkout', checkoutLimiter);
app.use('/api/wishlist', wishlistLimiter);
app.use('/api/admin', adminLimiter);

app.use('/api/home', homeRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/trends', trendsRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/pages', pageRoutes);
app.use('/api/giftcards', giftCardRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', verificationRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api', uploadRoutes);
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
  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  })

  function gracefulShutdown(signal) {
    console.log(`\n${signal} received — shutting down gracefully...`)
    server.close(async () => {
      await prisma.$disconnect()
      console.log('Prisma disconnected. Goodbye.')
      process.exit(0)
    })
    setTimeout(() => {
      console.error('Forced shutdown after timeout')
      process.exit(1)
    }, 10000)
  }

  process.on('SIGINT', () => gracefulShutdown('SIGINT'))
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
}

module.exports = app
