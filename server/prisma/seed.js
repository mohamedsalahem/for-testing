const { PrismaClient } = require('@prisma/client')
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')
require('dotenv').config()

const adapter = new PrismaMariaDb(process.env.DATABASE_URL, {})
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // ── Clean existing data ──
  await prisma.productImage.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.brand.deleteMany()

  // ── Brands ──
  const brandsData = [
    { id: 'brand-nike', name: 'Nike', slug: 'nike', logoUrl: 'https://imgext.spartoo.net/images/brands/nike.png', isVisible: true },
    { id: 'brand-reebok', name: 'Reebok', slug: 'reebok', logoUrl: 'https://imgext.spartoo.net/images/brands/reebok.png', isVisible: true },
    { id: 'brand-puma', name: 'Puma', slug: 'puma', logoUrl: 'https://imgext.spartoo.net/images/brands/puma.png', isVisible: true },
    { id: 'brand-adidas', name: 'Adidas', slug: 'adidas', logoUrl: 'https://imgext.spartoo.net/images/brands/adidas.png', isVisible: true },
    { id: 'brand-nb', name: 'New Balance', slug: 'new-balance', logoUrl: 'https://imgext.spartoo.net/images/brands/new-balance.png', isVisible: true },
    { id: 'brand-birkenstock', name: 'Birkenstock', slug: 'birkenstock', logoUrl: 'https://imgext.spartoo.net/images/brands/birkenstock.png', isVisible: true },
    { id: 'brand-converse', name: 'Converse', slug: 'converse', logoUrl: 'https://imgext.spartoo.net/images/brands/converse.png', isVisible: true },
    { id: 'brand-tamaris', name: 'Tamaris', slug: 'tamaris', logoUrl: 'https://imgext.spartoo.net/images/brands/tamaris.png', isVisible: true },
    { id: 'brand-vans', name: 'Vans', slug: 'vans', logoUrl: 'https://imgext.spartoo.net/images/brands/vans.png', isVisible: true },
    { id: 'brand-superga', name: 'Superga', slug: 'superga', logoUrl: 'https://imgext.spartoo.net/images/brands/superga.png', isVisible: true },
    { id: 'brand-geox', name: 'Geox', slug: 'geox', logoUrl: 'https://imgext.spartoo.net/images/brands/geox.png', isVisible: true },
    { id: 'brand-crocs', name: 'Crocs', slug: 'crocs', logoUrl: 'https://imgext.spartoo.net/images/brands/crocs.png', isVisible: true },
    { id: 'brand-dr-martens', name: 'Dr. Martens', slug: 'dr-martens', logoUrl: 'https://imgext.spartoo.net/images/brands/drmartens.png', isVisible: true },
    { id: 'brand-levis', name: "Levi's", slug: 'levis', logoUrl: 'https://imgext.spartoo.net/images/brands/levis.png', isVisible: true },
    { id: 'brand-tommy', name: 'Tommy Hilfiger', slug: 'tommy-hilfiger', logoUrl: 'https://imgext.spartoo.net/images/brands/tommy.png', isVisible: true },
    { id: 'brand-llbean', name: 'L.L.Bean', slug: 'llbean', logoUrl: 'https://imgext.spartoo.net/images/brands/llbean.png', isVisible: true },
    { id: 'brand-only', name: 'Only', slug: 'only', logoUrl: 'https://imgext.spartoo.net/images/brands/only.png', isVisible: true },
    { id: 'brand-desigual', name: 'Desigual', slug: 'desigual', logoUrl: 'https://imgext.spartoo.net/images/brands/desigual.png', isVisible: true },
  ]

  for (const brand of brandsData) {
    await prisma.brand.create({ data: brand })
  }
  console.log(`  ✓ ${brandsData.length} brands seeded`)

  // ── Categories ──
  const categoriesData = [
    { id: 'cat-shoes', name: 'Shoes', slug: 'shoes', imageUrl: 'https://imgext.spartoo.net/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-sneakers', name: 'Sneakers', slug: 'sneakers', imageUrl: 'https://imgext.spartoo.net/images/categories/sneakers.webp', isVisible: true },
    { id: 'cat-boots', name: 'Boots', slug: 'boots', imageUrl: 'https://imgext.spartoo.net/images/categories/boots.webp', isVisible: true },
    { id: 'cat-sandals', name: 'Sandals', slug: 'sandals', imageUrl: 'https://imgext.spartoo.net/images/categories/sandals.webp', isVisible: true },
    { id: 'cat-clothes', name: 'Clothes', slug: 'clothes', imageUrl: 'https://imgext.spartoo.net/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-bags', name: 'Bags', slug: 'bags', imageUrl: 'https://imgext.spartoo.net/images/categories/bags.webp', isVisible: true },
    { id: 'cat-accessories', name: 'Accessories', slug: 'accessories', imageUrl: 'https://imgext.spartoo.net/images/categories/accessories.webp', isVisible: true },
  ]

  for (const cat of categoriesData) {
    await prisma.category.create({ data: cat })
  }
  console.log(`  ✓ ${categoriesData.length} categories seeded`)

  // ── Products ──
  const cat = {
    shoes: 'cat-shoes',
    sneakers: 'cat-sneakers',
    boots: 'cat-boots',
    sandals: 'cat-sandals',
    clothes: 'cat-clothes',
    bags: 'cat-bags',
    accessories: 'cat-accessories',
  }

  const brand = {
    nike: 'brand-nike',
    reebok: 'brand-reebok',
    puma: 'brand-puma',
    adidas: 'brand-adidas',
    nb: 'brand-nb',
    birkenstock: 'brand-birkenstock',
    converse: 'brand-converse',
    tamaris: 'brand-tamaris',
    vans: 'brand-vans',
    superga: 'brand-superga',
    geox: 'brand-geox',
    crocs: 'brand-crocs',
    drmartens: 'brand-dr-martens',
    levis: 'brand-levis',
    tommy: 'brand-tommy',
    llbean: 'brand-llbean',
    only: 'brand-only',
    desigual: 'brand-desigual',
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
    await prisma.product.create({ data: p })
  }
  console.log(`  ✓ ${productsData.length} products seeded`)

  // ── Product Images ──
  const imageUrls = {
    'w-1': ['https://photos6.spartoo.net/photos/801/8019/8019_350_B.jpg', 'https://photos6.spartoo.net/photos/801/8019/8019_350_C.jpg'],
    'w-2': ['https://photos6.spartoo.net/photos/156/1562/1562_350_B.jpg', 'https://photos6.spartoo.net/photos/156/1562/1562_350_C.jpg'],
    'w-3': ['https://photos6.spartoo.net/photos/600/6008/6008_350_B.jpg'],
    'w-4': ['https://photos6.spartoo.net/photos/395/39512/39512_350_B.jpg'],
    'w-5': ['https://photos6.spartoo.net/photos/291/29191725/29191725_350_B.jpg'],
    'w-6': ['https://photos6.spartoo.net/photos/287/28720958/28720958_350_B.jpg'],
    'w-7': ['https://photos6.spartoo.net/photos/287/28720958/28720958_350_A.jpg'],
    'w-8': ['https://photos6.spartoo.net/photos/229/22916207/22916207_350_B.jpg'],
    'w-9': ['https://photos6.spartoo.net/photos/269/26911085/26911085_350_B.jpg'],
    'w-10': ['https://photos6.spartoo.net/photos/175/175733/175733_350_B.jpg'],
    'w-11': ['https://photos6.spartoo.net/photos/213/21394263/21394263_350_A.jpg'],
    'w-12': ['https://photos6.spartoo.net/photos/242/24278543/24278543_350_A.jpg'],
    'w-13': ['https://photos6.spartoo.net/photos/288/28864899/28864899_350_B.jpg'],
    'w-14': ['https://photos6.spartoo.net/photos/242/24270749/24270749_350_B.jpg'],
    'w-15': ['https://photos6.spartoo.net/photos/290/29035619/29035619_350_B.jpg'],
    'w-16': ['https://photos6.spartoo.net/photos/307/30725548/30725548_350_B.jpg'],
    'w-17': ['https://photos6.spartoo.net/photos/229/22916207/22916207_350_A.jpg'],
    'w-18': ['https://photos6.spartoo.net/photos/213/21394263/21394263_350_B.jpg'],
    'm-1': ['https://photos6.spartoo.net/photos/600/6008/6008_350_A.jpg'],
    'm-2': ['https://photos6.spartoo.net/photos/395/39512/39512_350_A.jpg'],
    'm-3': ['https://photos6.spartoo.net/photos/269/26911085/26911085_350_A.jpg'],
    'm-4': ['https://photos6.spartoo.net/photos/229/22916207/22916207_350_A.jpg'],
    'm-5': ['https://photos6.spartoo.net/photos/156/1562/1562_350_A.jpg'],
    'm-6': ['https://photos6.spartoo.net/photos/287/28720958/28720958_350_A.jpg'],
    'm-7': ['https://photos6.spartoo.net/photos/213/21394263/21394263_350_B.jpg'],
    'm-8': ['https://photos6.spartoo.net/photos/395/39512/39512_350_C.jpg'],
    'm-9': ['https://photos6.spartoo.net/photos/242/24278543/24278543_350_B.jpg'],
    'm-10': ['https://photos6.spartoo.net/photos/801/8019/8019_350_A.jpg'],
    'm-11': ['https://photos6.spartoo.net/photos/290/29035619/29035619_350_A.jpg'],
    'm-12': ['https://photos6.spartoo.net/photos/288/28864899/28864899_350_A.jpg'],
    'm-13': ['https://photos6.spartoo.net/photos/307/30725548/30725548_350_A.jpg'],
    'm-14': ['https://photos6.spartoo.net/photos/242/24250910/24250910_350_B.jpg'],
    'm-15': ['https://photos6.spartoo.net/photos/229/22916207/22916207_350_C.jpg'],
    'm-16': ['https://photos6.spartoo.net/photos/242/24278543/24278543_350_C.jpg'],
    'u-1': ['https://photos6.spartoo.net/photos/395/39512/39512_350_B.jpg'],
    'u-2': ['https://photos6.spartoo.net/photos/175/175733/175733_350_B.jpg'],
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
