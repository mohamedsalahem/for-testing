require('dotenv').config();

const REQUIRED_ENV = ['JWT_SECRET', 'DATABASE_URL']
for (const envVar of REQUIRED_ENV) {
  if (!process.env[envVar]) {
    throw new Error(`${envVar} environment variable is required`)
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

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());

const CLIENT_URL = process.env.CLIENT_URL
if (CLIENT_URL) {
  app.use(cors({ origin: CLIENT_URL, credentials: true }))
} else {
  app.use(cors())
}

app.use(express.json({ limit: '1mb' }));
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

const { imageUrlValidationMiddleware } = require('./middleware/validateImageUrl');
app.use('/api', imageUrlValidationMiddleware);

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
const adminRoutes = require('./routes/admin');
const prisma = require('./db/prisma');

app.use('/api/auth', authLimiter);
app.use('/api', generalLimiter);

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
app.use('/api/admin', adminRoutes);

app.get('/api/health', async (req, res) => {
  try {
    await prisma.product.count();
    res.json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

app.use((err, req, res, next) => {
  const status = err.status || 500
  console.error(`[${status}] ${err.message}${status === 500 ? ' - ' + err.stack : ''}`)
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
    code: err.code || null,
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
