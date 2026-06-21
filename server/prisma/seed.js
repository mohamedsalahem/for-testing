const { PrismaClient } = require('@prisma/client')
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')
require('dotenv').config()

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}

const url = new URL(connectionString)
const sslMode = url.searchParams.get('ssl-mode') || url.searchParams.get('sslmode')
const sslConfig = sslMode === 'require' ? {} : { rejectUnauthorized: false }

const config = {
  host: url.hostname,
  port: Number(url.port) || 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ''),
  ssl: sslConfig,
  connectTimeout: 5000,
}

const adapter = new PrismaMariaDb(config, {})
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // ── Clean existing data (respect FK order) ──
  await prisma.wishlistItem.deleteMany()
  await prisma.orderItem.deleteMany()
  await prisma.cartItem.deleteMany()
  await prisma.cart.deleteMany()
  await prisma.order.deleteMany()
  await prisma.productImage.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.brand.deleteMany()
  await prisma.user.deleteMany()
  await prisma.banner.deleteMany()
  await prisma.influencer.deleteMany()
  await prisma.trend.deleteMany()
  await prisma.homeBrand.deleteMany()

  // ── Brands ──
  const brandsData = [
    { id: 'brand-nike', name: 'Nike', slug: 'nike', logoUrl: '/images/brands/nike.png', isVisible: true },
    { id: 'brand-reebok', name: 'Reebok', slug: 'reebok', logoUrl: '/images/brands/reebok.png', isVisible: true },
    { id: 'brand-puma', name: 'Puma', slug: 'puma', logoUrl: '/images/brands/puma.png', isVisible: true },
    { id: 'brand-adidas', name: 'Adidas', slug: 'adidas', logoUrl: '/images/brands/adidas.png', isVisible: true },
    { id: 'brand-nb', name: 'New Balance', slug: 'new-balance', logoUrl: '/images/brands/new-balance.png', isVisible: true },
    { id: 'brand-birkenstock', name: 'Birkenstock', slug: 'birkenstock', logoUrl: '/images/brands/birkenstock.png', isVisible: true },
    { id: 'brand-converse', name: 'Converse', slug: 'converse', logoUrl: '/images/brands/converse.png', isVisible: true },
    { id: 'brand-tamaris', name: 'Tamaris', slug: 'tamaris', logoUrl: '/images/brands/tamaris.png', isVisible: true },
    { id: 'brand-vans', name: 'Vans', slug: 'vans', logoUrl: '/images/brands/vans.png', isVisible: true },
    { id: 'brand-superga', name: 'Superga', slug: 'superga', logoUrl: '/images/brands/superga.png', isVisible: true },
    { id: 'brand-geox', name: 'Geox', slug: 'geox', logoUrl: '/images/brands/geox.png', isVisible: true },
    { id: 'brand-crocs', name: 'Crocs', slug: 'crocs', logoUrl: '/images/brands/crocs.png', isVisible: true },
    { id: 'brand-dr-martens', name: 'Dr. Martens', slug: 'dr-martens', logoUrl: '/images/brands/drmartens.png', isVisible: true },
    { id: 'brand-levis', name: "Levi's", slug: 'levis', logoUrl: '/images/brands/levis.png', isVisible: true },
    { id: 'brand-tommy', name: 'Tommy Hilfiger', slug: 'tommy-hilfiger', logoUrl: '/images/brands/tommy.png', isVisible: true },
    { id: 'brand-llbean', name: 'L.L.Bean', slug: 'llbean', logoUrl: '/images/brands/llbean.png', isVisible: true },
    { id: 'brand-only', name: 'Only', slug: 'only', logoUrl: '/images/brands/only.png', isVisible: true },
    { id: 'brand-desigual', name: 'Desigual', slug: 'desigual', logoUrl: '/images/brands/desigual.png', isVisible: true },
  ]

  for (const brand of brandsData) {
    await prisma.brand.create({ data: brand })
  }
  console.log(`  ✓ ${brandsData.length} brands seeded`)

  // ── Categories ──
  const categoriesData = [
    { id: 'cat-shoes', name: 'Shoes', slug: 'shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-sneakers', name: 'Sneakers', slug: 'sneakers', imageUrl: '/images/categories/sneakers.webp', isVisible: true },
    { id: 'cat-boots', name: 'Boots', slug: 'boots', imageUrl: '/images/categories/boots.webp', isVisible: true },
    { id: 'cat-sandals', name: 'Sandals', slug: 'sandals', imageUrl: '/images/categories/sandals.webp', isVisible: true },
    { id: 'cat-clothes', name: 'Clothes', slug: 'clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-bags', name: 'Bags', slug: 'bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-accessories', name: 'Accessories', slug: 'accessories', imageUrl: '/images/categories/accessories.webp', isVisible: true },
  ]

  for (const cat of categoriesData) {
    await prisma.category.create({ data: cat })
  }
  console.log(`  ✓ ${categoriesData.length} categories seeded`)

  // ── Products ──
  const cat = {
    shoes: 'cat-shoes', sneakers: 'cat-sneakers', boots: 'cat-boots',
    sandals: 'cat-sandals', clothes: 'cat-clothes', bags: 'cat-bags',
    accessories: 'cat-accessories',
  }

  const brand = {
    nike: 'brand-nike', reebok: 'brand-reebok', puma: 'brand-puma',
    adidas: 'brand-adidas', nb: 'brand-nb', birkenstock: 'brand-birkenstock',
    converse: 'brand-converse', tamaris: 'brand-tamaris', vans: 'brand-vans',
    superga: 'brand-superga', geox: 'brand-geox', crocs: 'brand-crocs',
    drmartens: 'brand-dr-martens', levis: 'brand-levis', tommy: 'brand-tommy',
    llbean: 'brand-llbean', only: 'brand-only', desigual: 'brand-desigual',
  }

  const productId = (prefix, num) => `prod-${prefix}-${num}`

  const productsData = [
    // ── Women's Shoes ──
    { id: productId('w', 1), name: 'Arizona Soft', slug: 'arizona-soft', description: 'Iconic two-strap sandal with contoured footbed.', price: 99.95, compareAtPrice: 119.95, gender: 'women', isNew: false, isEco: true, brandId: brand.birkenstock, categoryId: cat.sandals },
    { id: productId('w', 2), name: 'Chuck Taylor All Star Ox', slug: 'chuck-taylor-ox', description: 'Timeless canvas sneaker with classic patch.', price: 74.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.converse, categoryId: cat.sneakers },
    { id: productId('w', 3), name: '2750 Classic Washed', slug: '2750-classic-washed', description: 'Lightweight canvas sneaker with vulcanized sole.', price: 69.99, compareAtPrice: 89.99, gender: 'women', isNew: true, isEco: false, brandId: brand.superga, categoryId: cat.sneakers },
    { id: productId('w', 4), name: 'Classic Slip-On Checkered', slug: 'classic-slip-on-checkered', description: 'Iconic slip-on sneaker with checkerboard print.', price: 85.00, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.vans, categoryId: cat.sneakers },
    { id: productId('w', 5), name: '28210-001 Lace Bootie', slug: '28210-001-bootie', description: 'Elegant lace-up bootie with block heel.', price: 129.99, compareAtPrice: 159.99, gender: 'women', isNew: true, isEco: false, brandId: brand.tamaris, categoryId: cat.boots },
    { id: productId('w', 6), name: 'Blaire Black Leather Boot', slug: 'blaire-black-boot', description: 'Sleek leather Chelsea boot with side zip.', price: 169.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.drmartens, categoryId: cat.boots },
    { id: productId('w', 7), name: 'Air Max 90 Essential', slug: 'air-max-90-essential', description: 'Iconic sneaker with visible Air cushioning.', price: 139.99, compareAtPrice: 159.99, gender: 'women', isNew: false, isEco: false, brandId: brand.nike, categoryId: cat.sneakers },
    { id: productId('w', 8), name: 'Classics Leather Runner', slug: 'classics-leather-runner', description: 'Retro leather runner with heritage styling.', price: 89.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.reebok, categoryId: cat.sneakers },
    { id: productId('w', 9), name: 'JEARL SAND B Flat Sandal', slug: 'jearl-sand-b', description: 'Comfortable flat sandal with cushioned sole.', price: 91.99, compareAtPrice: 115.00, gender: 'women', isNew: false, isEco: false, brandId: brand.geox, categoryId: cat.sandals },
    { id: productId('w', 10), name: 'Classic Clog', slug: 'classic-clog', description: 'Lightweight and comfortable classic clog.', price: 49.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: true, brandId: brand.crocs, categoryId: cat.shoes },
    { id: productId('w', 11), name: 'Caoutchouc Ankle Boot', slug: 'caoutchouc-ankle-boot', description: 'Waterproof ankle boot with rubber outsole.', price: 145.00, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.llbean, categoryId: cat.boots },
    { id: productId('w', 12), name: 'Suede Mule Slide', slug: 'suede-mule-slide', description: 'Luxurious suede mule with padded insole.', price: 79.99, compareAtPrice: 99.99, gender: 'women', isNew: false, isEco: false, brandId: brand.puma, categoryId: cat.shoes },

    // ── Women's Clothes ──
    { id: productId('w', 13), name: 'ONLFRY Ribbed Top', slug: 'onlfry-ribbed-top', description: 'Stretchy ribbed knit top with scoop neck.', price: 39.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.only, categoryId: cat.clothes },
    { id: productId('w', 14), name: 'VEST LISA Puffer Jacket', slug: 'vest-lisa-puffer', description: 'Warm quilted puffer jacket with zip closure.', price: 109.60, compareAtPrice: 137.00, gender: 'women', isNew: false, isEco: false, brandId: brand.desigual, categoryId: cat.clothes },
    { id: productId('w', 15), name: 'Original Trucker Jacket', slug: 'original-trucker', description: 'Classic denim trucker jacket with button front.', price: 98.00, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.levis, categoryId: cat.clothes },
    { id: productId('w', 16), name: 'Essential Hoodie', slug: 'essential-hoodie-w', description: 'Soft cotton-blend hoodie with kangaroo pocket.', price: 59.99, compareAtPrice: 79.99, gender: 'women', isNew: false, isEco: false, brandId: brand.tommy, categoryId: cat.clothes },
    { id: productId('w', 17), name: 'Suede Crossbody Bag', slug: 'suede-crossbody', description: 'Genuine suede crossbody bag with adjustable strap.', price: 89.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.desigual, categoryId: cat.bags },
    { id: productId('w', 18), name: 'Wool Blend Scarf', slug: 'wool-blend-scarf', description: 'Soft wool blend scarf with fringed ends.', price: 34.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: true, brandId: brand.llbean, categoryId: cat.accessories },

    // ── Men's Shoes ──
    { id: productId('m', 1), name: 'Ultraboost Light', slug: 'ultraboost-light', description: 'Comfort-driven sneaker with flexible Primeknit upper.', price: 159.99, compareAtPrice: 189.99, gender: 'men', isNew: false, isEco: false, brandId: brand.adidas, categoryId: cat.sneakers },
    { id: productId('m', 2), name: 'Air Zoom Pegasus 40', slug: 'air-zoom-pegasus-40', description: 'Lightweight running shoe with responsive cushioning.', price: 129.99, compareAtPrice: 149.99, gender: 'men', isNew: false, isEco: false, brandId: brand.nike, categoryId: cat.shoes },
    { id: productId('m', 3), name: 'Leather Lace-Up Oxford', slug: 'leather-lace-up-oxford', description: 'Polished leather oxford with durable sole.', price: 119.99, compareAtPrice: null, gender: 'men', isNew: true, isEco: false, brandId: brand.geox, categoryId: cat.shoes },
    { id: productId('m', 4), name: 'Classics Leather Low Top', slug: 'classics-leather-low', description: 'Retro leather sneaker with heritage styling.', price: 89.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.reebok, categoryId: cat.sneakers },
    { id: productId('m', 5), name: 'Chuck Taylor All Star Hi', slug: 'chuck-taylor-hi', description: 'High-top canvas sneaker with iconic ankle patch.', price: 84.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.converse, categoryId: cat.sneakers },
    { id: productId('m', 6), name: '1460 Pascal Boot', slug: '1460-pascal-boot', description: '8-eye leather boot with soft grain finish.', price: 199.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.drmartens, categoryId: cat.boots },
    { id: productId('m', 7), name: 'Suede Chukka Boot', slug: 'suede-chukka-boot', description: 'Classic chukka boot with crepe sole.', price: 129.99, compareAtPrice: 159.99, gender: 'men', isNew: true, isEco: false, brandId: brand.llbean, categoryId: cat.boots },
    { id: productId('m', 8), name: 'Old Skool Skate Shoe', slug: 'old-skool', description: 'Classic skate shoe with suede toe cap.', price: 74.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.vans, categoryId: cat.sneakers },
    { id: productId('m', 9), name: 'Suede Espadrille', slug: 'suede-espadrille', description: 'Comfortable espadrille with jute sole.', price: 54.99, compareAtPrice: 69.99, gender: 'men', isNew: true, isEco: true, brandId: brand.puma, categoryId: cat.shoes },
    { id: productId('m', 10), name: 'Leather Slide Sandal', slug: 'leather-slide-sandal', description: 'Premium leather slide with cushioned footbed.', price: 69.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.birkenstock, categoryId: cat.sandals },

    // ── Men's Clothes ──
    { id: productId('m', 11), name: 'Classic Fit Polo Shirt', slug: 'classic-fit-polo', description: 'Cotton pique polo shirt with ribbed collar.', price: 49.99, compareAtPrice: 69.99, gender: 'men', isNew: false, isEco: false, brandId: brand.tommy, categoryId: cat.clothes },
    { id: productId('m', 12), name: 'Original 501 Jeans', slug: 'original-501', description: 'Straight leg jeans with button fly.', price: 89.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.levis, categoryId: cat.clothes },
    { id: productId('m', 13), name: 'Essential Hoodie', slug: 'essential-hoodie-m', description: 'Soft cotton hoodie with drawstring hood.', price: 64.99, compareAtPrice: 84.99, gender: 'men', isNew: false, isEco: false, brandId: brand.nike, categoryId: cat.clothes },
    { id: productId('m', 14), name: 'Chino Slim Trousers', slug: 'chino-slim-trousers', description: 'Stretch cotton chino with slim fit.', price: 69.99, compareAtPrice: null, gender: 'men', isNew: true, isEco: false, brandId: brand.tommy, categoryId: cat.clothes },
    { id: productId('m', 15), name: 'Leather Backpack', slug: 'leather-backpack', description: 'Genuine leather backpack with padded laptop sleeve.', price: 129.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.puma, categoryId: cat.bags },
    { id: productId('m', 16), name: 'Wool Beanie Hat', slug: 'wool-beanie', description: 'Ribbed knit wool beanie with folded brim.', price: 24.99, compareAtPrice: null, gender: 'men', isNew: true, isEco: true, brandId: brand.llbean, categoryId: cat.accessories },

    // ── Unisex / All ──
    { id: productId('u', 1), name: 'Classic Slip-On', slug: 'classic-slip-on', description: 'Iconic slip-on sneaker with elastic side accents.', price: 75.00, compareAtPrice: null, gender: 'unisex', isNew: false, isEco: false, brandId: brand.vans, categoryId: cat.sneakers },
    { id: productId('u', 2), name: 'Classic Clog', slug: 'classic-clog-unisex', description: 'Lightweight clog with ventilation holes.', price: 44.99, compareAtPrice: null, gender: 'unisex', isNew: false, isEco: true, brandId: brand.crocs, categoryId: cat.shoes },
  ]

  for (const p of productsData) {
    await prisma.product.create({ data: { ...p, stock: 50 } })
  }
  console.log(`  ✓ ${productsData.length} products seeded`)

  // ── Product Images ──
  const imageUrls = {
    'w-1': ['/images/products/product-w-1.jpg', '/images/products/product-w-1alt.jpg'],
    'w-2': ['/images/products/product-w-2.jpg', '/images/products/product-w-2alt.jpg'],
    'w-3': ['/images/products/product-w-3.jpg'],
    'w-4': ['/images/products/product-w-4.jpg'],
    'w-5': ['/images/products/product-w-5.jpg'],
    'w-6': ['/images/products/product-w-6.jpg'],
    'w-7': ['/images/products/product-w-7.jpg'],
    'w-8': ['/images/products/product-w-8.jpg'],
    'w-9': ['/images/products/product-w-9.jpg'],
    'w-10': ['/images/products/product-w-10.jpg'],
    'w-11': ['/images/products/product-w-11.jpg'],
    'w-12': ['/images/products/product-w-12.jpg'],
    'w-13': ['/images/products/product-w-13.jpg'],
    'w-14': ['/images/products/product-w-14.jpg'],
    'w-15': ['/images/products/product-w-15.jpg'],
    'w-16': ['/images/products/product-w-16.jpg'],
    'w-17': ['/images/products/product-w-17.jpg'],
    'w-18': ['/images/products/product-w-18.jpg'],
    'm-1': ['/images/products/product-m-1.jpg'],
    'm-2': ['/images/products/product-m-2.jpg'],
    'm-3': ['/images/products/product-m-3.jpg'],
    'm-4': ['/images/products/product-m-4.jpg'],
    'm-5': ['/images/products/product-m-5.jpg'],
    'm-6': ['/images/products/product-m-6.jpg'],
    'm-7': ['/images/products/product-m-7.jpg'],
    'm-8': ['/images/products/product-m-8.jpg'],
    'm-9': ['/images/products/product-m-9.jpg'],
    'm-10': ['/images/products/product-m-10.jpg'],
    'm-11': ['/images/products/product-m-11.jpg'],
    'm-12': ['/images/products/product-m-12.jpg'],
    'm-13': ['/images/products/product-m-13.jpg'],
    'm-14': ['/images/products/product-m-14.jpg'],
    'm-15': ['/images/products/product-m-15.jpg'],
    'm-16': ['/images/products/product-m-16.jpg'],
    'u-1': ['/images/products/product-u-1.jpg'],
    'u-2': ['/images/products/product-u-2.jpg'],
  }

  let imgCount = 0
  for (const [key, urls] of Object.entries(imageUrls)) {
    const pid = `prod-${key}`
    for (let i = 0; i < urls.length; i++) {
      await prisma.productImage.create({
        data: {
          id: `img-${key}-${i}`,
          url: urls[i],
          alt: `Product image ${i + 1}`,
          sortOrder: i,
          productId: pid,
        },
      })
      imgCount++
    }
  }
  console.log(`  ✓ ${imgCount} product images seeded`)

  // ── Banners (homepage hero banners) ──
  const bannersData = [
    { id: 'banner-1', title: 'Bags Collection', subtitle: 'Discover our latest arrivals', image: '/images/banners/bags.jpg', buttonText: 'Shop Now', buttonColor: '#c30040', link: '/women/bags', sortOrder: 0 },
    { id: 'banner-2', title: 'Dream in Green', subtitle: 'Eco-friendly fashion', image: '/images/banners/green.jpg', buttonText: 'Discover', buttonColor: '#363636', link: '/women/clothes', sortOrder: 1 },
    { id: 'banner-3', title: 'EMINENCE', subtitle: 'Premium selection', image: '/images/banners/eminence.jpg', buttonText: 'Explore', buttonColor: '#c30040', link: '/men', sortOrder: 2 },
    { id: 'banner-4', title: 'Moony Mood', subtitle: 'New season styles', image: '/images/banners/moony.jpg', buttonText: 'Shop', buttonColor: '#363636', link: '/women', sortOrder: 3 },
    { id: 'banner-5', title: 'Carlington', subtitle: 'Timeless elegance', image: '/images/banners/carlington.jpg', buttonText: 'View', buttonColor: '#c30040', link: '/men/shoes', sortOrder: 4 },
  ]

  for (const banner of bannersData) {
    await prisma.banner.create({ data: banner })
  }
  console.log(`  ✓ ${bannersData.length} banners seeded`)

  // ── Influencers (homepage carousel) ──
  const influencersData = [
    { id: 'inf-1', image: '/images/influencers/influencer-1.jpg', username: '@sarah_style', brand: 'Nike', link: '/brands/nike', hasVideo: false },
    { id: 'inf-2', image: '/images/influencers/influencer-2.jpg', username: '@james_fashion', brand: 'Adidas', link: '/brands/adidas', hasVideo: false },
    { id: 'inf-3', image: '/images/influencers/influencer-3.jpg', username: '@emma_trends', brand: 'Puma', link: '/brands/puma', hasVideo: true },
    { id: 'inf-4', image: '/images/influencers/influencer-4.jpg', username: '@luca_wear', brand: 'Vans', link: '/brands/vans', hasVideo: false },
    { id: 'inf-5', image: '/images/influencers/influencer-5.jpg', username: '@mia_shoes', brand: 'Birkenstock', link: '/brands/birkenstock', hasVideo: false },
    { id: 'inf-6', image: '/images/influencers/influencer-6.jpg', username: '@noah_urban', brand: 'Converse', link: '/brands/converse', hasVideo: false },
    { id: 'inf-7', image: '/images/influencers/influencer-7.jpg', username: '@olivia_eco', brand: 'Reebok', link: '/brands/reebok', hasVideo: true },
    { id: 'inf-8', image: '/images/influencers/influencer-8.jpg', username: '@liam_street', brand: 'New Balance', link: '/brands/new-balance', hasVideo: false },
  ]

  for (const inf of influencersData) {
    await prisma.influencer.create({ data: inf })
  }
  console.log(`  ✓ ${influencersData.length} influencers seeded`)

  // ── Trends (homepage inspirations) ──
  const trendsData = [
    { id: 'trend-1', title: 'Summer Essentials', subtitle: 'Light and breezy', image: '/images/trends/summer.jpg' },
    { id: 'trend-2', title: 'Street Style', subtitle: 'Urban looks', image: '/images/trends/street.jpg' },
    { id: 'trend-3', title: 'Eco Friendly', subtitle: 'Sustainable choices', image: '/images/trends/eco.jpg' },
    { id: 'trend-4', title: 'Premium Leather', subtitle: 'Crafted quality', image: '/images/trends/leather.jpg' },
    { id: 'trend-5', title: 'Sport Chic', subtitle: 'Active lifestyle', image: '/images/trends/sport.jpg' },
    { id: 'trend-6', title: 'Evening Elegance', subtitle: 'Dress to impress', image: '/images/trends/evening.jpg' },
    { id: 'trend-7', title: 'Minimalist', subtitle: 'Clean lines', image: '/images/trends/minimal.jpg' },
    { id: 'trend-8', title: 'Bold Colors', subtitle: 'Make a statement', image: '/images/trends/bold.jpg' },
    { id: 'trend-9', title: 'Vintage Revival', subtitle: 'Retro vibes', image: '/images/trends/vintage.jpg' },
    { id: 'trend-10', title: 'Beach Ready', subtitle: 'Vacation mode', image: '/images/trends/beach.jpg' },
  ]

  for (const trend of trendsData) {
    await prisma.trend.create({ data: trend })
  }
  console.log(`  ✓ ${trendsData.length} trends seeded`)

  // ── Home Brands (brand logo carousel) ──
  const homeBrandsData = [
    { id: 'hb-1', name: 'Nike', image: '/images/brands/nike.png', link: '/brands/nike', groupName: 'brands', sortOrder: 0 },
    { id: 'hb-2', name: 'Adidas', image: '/images/brands/adidas.png', link: '/brands/adidas', groupName: 'brands', sortOrder: 1 },
    { id: 'hb-3', name: 'Puma', image: '/images/brands/puma.png', link: '/brands/puma', groupName: 'brands', sortOrder: 2 },
    { id: 'hb-4', name: 'Reebok', image: '/images/brands/reebok.png', link: '/brands/reebok', groupName: 'brands', sortOrder: 3 },
    { id: 'hb-5', name: 'Vans', image: '/images/brands/vans.png', link: '/brands/vans', groupName: 'brands', sortOrder: 4 },
    { id: 'hb-6', name: 'Converse', image: '/images/brands/converse.png', link: '/brands/converse', groupName: 'brands', sortOrder: 5 },
    { id: 'hb-7', name: 'Birkenstock', image: '/images/brands/birkenstock.png', link: '/brands/birkenstock', groupName: 'brands', sortOrder: 6 },
    { id: 'hb-8', name: 'New Balance', image: '/images/brands/new-balance.png', link: '/brands/new-balance', groupName: 'brands', sortOrder: 7 },
  ]

  for (const hb of homeBrandsData) {
    await prisma.homeBrand.create({ data: hb })
  }
  console.log(`  ✓ ${homeBrandsData.length} home brands seeded`)

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
