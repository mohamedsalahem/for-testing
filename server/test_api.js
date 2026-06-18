require('dotenv').config()
const express = require('express')
const cors = require('cors')
const homeRoutes = require('./src/routes/home')
const productRoutes = require('./src/routes/products')
const categoryRoutes = require('./src/routes/categories')
const brandRoutes = require('./src/routes/brands')
const prisma = require('./src/db/prisma')

const app = express()
app.use(cors())
app.use(express.json())
app.use('/api/home', homeRoutes)
app.use('/api/products', productRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/brands', brandRoutes)

app.get('/api/health', async (req, res) => {
  try {
    await prisma.product.count()
    res.json({ status: 'ok', database: 'connected' })
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'disconnected' })
  }
})

const server = app.listen(3005, async () => {
  console.log('Test server on 3005')

  try {
    const res = await fetch('http://localhost:3005/api/products?gender=women')
    const data = await res.json()
    console.log('Women products response:', JSON.stringify(data, null, 2).substring(0, 500))
  } catch (err) {
    console.error('Error:', err.message)
  }

  server.close()
  process.exit(0)
})
