const express = require('express')
const router = express.Router()
const prisma = require('../db/prisma')

const SITE_URL = process.env.CLIENT_URL || 'http://localhost:5173'

const STATIC_PAGES = [
  { loc: '/', priority: '1.0', changefreq: 'daily' },
  { loc: '/women', priority: '0.9', changefreq: 'daily' },
  { loc: '/men', priority: '0.9', changefreq: 'daily' },
  { loc: '/children', priority: '0.9', changefreq: 'daily' },
  { loc: '/accessories', priority: '0.7', changefreq: 'weekly' },
  { loc: '/bags', priority: '0.7', changefreq: 'weekly' },
  { loc: '/beauty', priority: '0.7', changefreq: 'weekly' },
  { loc: '/clearance', priority: '0.6', changefreq: 'daily' },
  { loc: '/eco-friendly', priority: '0.6', changefreq: 'weekly' },
  { loc: '/exclusives', priority: '0.6', changefreq: 'weekly' },
  { loc: '/large-sizes', priority: '0.6', changefreq: 'weekly' },
  { loc: '/luxury', priority: '0.6', changefreq: 'weekly' },
  { loc: '/new-arrivals', priority: '0.8', changefreq: 'daily' },
  { loc: '/sneakers', priority: '0.7', changefreq: 'weekly' },
  { loc: '/sport', priority: '0.7', changefreq: 'weekly' },
  { loc: '/brands', priority: '0.8', changefreq: 'weekly' },
  { loc: '/trends', priority: '0.8', changefreq: 'weekly' },
  { loc: '/about', priority: '0.3', changefreq: 'monthly' },
  { loc: '/contact', priority: '0.4', changefreq: 'monthly' },
  { loc: '/faq', priority: '0.4', changefreq: 'monthly' },
  { loc: '/terms', priority: '0.2', changefreq: 'monthly' },
  { loc: '/privacy', priority: '0.2', changefreq: 'monthly' },
  { loc: '/sponsor', priority: '0.3', changefreq: 'monthly' },
  { loc: '/legal-mentions', priority: '0.2', changefreq: 'monthly' },
  { loc: '/marketplace', priority: '0.3', changefreq: 'monthly' },
  { loc: '/digital-service-act', priority: '0.2', changefreq: 'monthly' },
  { loc: '/mobile-app', priority: '0.3', changefreq: 'monthly' },
]

const GENDERS = ['women', 'men', 'children']

function xmlUrl(loc, priority = '0.5', changefreq = 'weekly', lastmod) {
  const date = lastmod ? new Date(lastmod).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  return `  <url>\n    <loc>${SITE_URL}${loc}</loc>\n    <lastmod>${date}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
}

router.get('/sitemap.xml', async (req, res) => {
  try {
    const urls = STATIC_PAGES.map(p => xmlUrl(p.loc, p.priority, p.changefreq))

    const products = await prisma.product.findMany({
      where: { isVisible: true, deletedAt: null },
      select: { slug: true, gender: true, Category: { select: { slug: true } }, updatedAt: true },
    })
    for (const p of products) {
      const gender = p.gender && GENDERS.includes(p.gender.toLowerCase()) ? p.gender.toLowerCase() : 'children'
      const categorySlug = p.Category?.slug || ''
      urls.push(xmlUrl(`/${gender}/${categorySlug}/${p.slug}`, '0.8', 'weekly', p.updatedAt))
    }

    const brands = await prisma.brand.findMany({
      where: { isVisible: true },
      select: { slug: true, updatedAt: true },
    })
    for (const b of brands) {
      urls.push(xmlUrl(`/brands/${b.slug}`, '0.7', 'weekly', b.updatedAt))
    }

    const trends = await prisma.trend.findMany({
      select: { id: true, updatedAt: true },
    })
    for (const t of trends) {
      urls.push(xmlUrl(`/trends/${t.id}`, '0.6', 'weekly', t.updatedAt))
    }

    const categories = await prisma.category.findMany({
      where: { isVisible: true },
      select: { slug: true, updatedAt: true },
    })
    for (const gender of GENDERS) {
      for (const c of categories) {
        urls.push(xmlUrl(`/${gender}/${c.slug}`, '0.7', 'weekly', c.updatedAt))
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    res.header('Content-Type', 'application/xml; charset=utf-8')
    res.set('Cache-Control', 'public, max-age=3600, s-maxage=7200')
    res.send(xml)
  } catch (err) {
    req.log?.error('Sitemap generation failed: ' + err.message)
    res.status(500).send('Internal server error')
  }
})

router.get('/robots.txt', (req, res) => {
  res.type('text/plain')
  res.send([
    'User-agent: *',
    'Allow: /',
    '',
    'Disallow: /cart',
    'Disallow: /checkout',
    'Disallow: /account',
    'Disallow: /orders',
    'Disallow: /wishlist',
    'Disallow: /login',
    'Disallow: /register',
    'Disallow: /password_forgotten',
    'Disallow: /reset-password',
    'Disallow: /verify-email',
    'Disallow: /admin',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
  ].join('\n'))
})

module.exports = router
