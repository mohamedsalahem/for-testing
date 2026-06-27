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

  // ── Clean existing data (short metadata lock timeout to avoid hanging) ──
  await prisma.$executeRawUnsafe("SET SESSION lock_wait_timeout = 2")
  await prisma.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS = 0")
  const tables = ['WishlistItem','OrderItem','CartItem','Cart','Order',
    'ProductImage','Product','Category','Brand','User','Banner',
    'Influencer','Trend','HomeBrand','Address','Review','RefreshToken',
    'PasswordResetToken','ReturnRequest','Notification','GiftCard',
    'Coupon','Newsletter','Page','IdempotencyRecord','AuditLog']
  for (const t of tables) {
    for (let attempt = 0; attempt < 10; attempt++) {
      try {
        await prisma.$executeRawUnsafe(`TRUNCATE TABLE \`${t}\``)
        break
      } catch (e) {
        if (attempt === 9) {
          // Last resort — try DELETE as fallback
          try { await prisma.$executeRawUnsafe(`DELETE FROM \`${t}\``) } catch (_) {}
        } else {
          await new Promise(r => setTimeout(r, 3000))
        }
      }
    }
  }
  await prisma.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS = 1")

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

  await prisma.brand.createMany({ data: brandsData })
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
    { id: 'cat-exclusives', name: 'Exclusives', slug: 'exclusives', imageUrl: '/images/categories/exclusives.webp', isVisible: true },
    { id: 'cat-sport', name: 'Sport', slug: 'sport', imageUrl: '/images/categories/sport.webp', isVisible: true },
    { id: 'cat-luxury', name: 'Luxury', slug: 'luxury', imageUrl: '/images/categories/luxury.webp', isVisible: true },
    { id: 'cat-beauty', name: 'Beauty', slug: 'beauty', imageUrl: '/images/categories/beauty.webp', isVisible: true },
  ]

  await prisma.category.createMany({ data: categoriesData })

  // ── Sub-categories (for sidebar CategoryTree sub-items) ──
  const subCategoriesData = [
    // Shoes sub-categories
    { id: 'cat-shoes-trainers', name: 'Trainers', slug: 'shoes-trainers', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-sandals', name: 'Sandals', slug: 'shoes-sandals', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-mules-clogs', name: 'Mules / Clogs', slug: 'shoes-mules-clogs', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-flip-flops-slides', name: 'Flip-flops / Slides', slug: 'shoes-flip-flops-slides', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-loafers-boat-shoes', name: 'Loafers & Boat shoes', slug: 'shoes-loafers-boat-shoes', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-ankle-boots-boots', name: 'Ankle boots / Boots', slug: 'shoes-ankle-boots-boots', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-skate-shoes', name: 'Skate shoes', slug: 'shoes-skate-shoes', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-flat-shoes', name: 'Flat shoes', slug: 'shoes-flat-shoes', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-roller-shoes', name: 'Roller shoes', slug: 'shoes-roller-shoes', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-derby-shoes-brogue-shoes', name: 'Derby shoes & Brogue shoes', slug: 'shoes-derby-shoes-brogue-shoes', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-boots', name: 'Boots', slug: 'shoes-boots', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-court-shoes', name: 'Court shoes', slug: 'shoes-court-shoes', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-espadrilles', name: 'Espadrilles', slug: 'shoes-espadrilles', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-slip-ons', name: 'Slip ons', slug: 'shoes-slip-ons', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-slippers', name: 'Slippers', slug: 'shoes-slippers', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    { id: 'cat-shoes-sports-shoes', name: 'Sports shoes', slug: 'shoes-sports-shoes', parentId: 'cat-shoes', imageUrl: '/images/categories/shoes.webp', isVisible: true },
    // Bags sub-categories
    { id: 'cat-bags-messenger-shoulder-bags', name: 'Messenger / Shoulder bags', slug: 'bags-messenger-shoulder-bags', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-rucksacks', name: 'Rucksacks', slug: 'bags-rucksacks', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-shopper-bags', name: 'Shopper bags', slug: 'bags-shopper-bags', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-briefcases', name: 'Briefcases', slug: 'bags-briefcases', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-computer-bags', name: 'Computer bags', slug: 'bags-computer-bags', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-pencil-cases', name: 'Pencil Cases', slug: 'bags-pencil-cases', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-pouches-clutches', name: 'Pouches / Clutches', slug: 'bags-pouches-clutches', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-sports-bags', name: 'Sports bags', slug: 'bags-sports-bags', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-suitcase', name: 'Suitcase', slug: 'bags-suitcase', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-travel-bags', name: 'Travel bags', slug: 'bags-travel-bags', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-vanity-bags-toiletry-bags', name: 'Vanity bags / Toiletry bags', slug: 'bags-vanity-bags-toiletry-bags', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    { id: 'cat-bags-wallets-purses', name: 'Wallets / Purses', slug: 'bags-wallets-purses', parentId: 'cat-bags', imageUrl: '/images/categories/bags.webp', isVisible: true },
    // Clothes sub-categories
    { id: 'cat-clothes-jackets', name: 'Jackets', slug: 'clothes-jackets', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-t-shirts-polo-shirts', name: 'T-shirts & Polo shirts', slug: 'clothes-t-shirts-polo-shirts', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-joggers-tracksuits', name: 'Joggers & Tracksuits', slug: 'clothes-joggers-tracksuits', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-jumpers-cardigans', name: 'Jumpers & Cardigans', slug: 'clothes-jumpers-cardigans', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-swimwear', name: 'Swimwear', slug: 'clothes-swimwear', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-bodysuits', name: 'Bodysuits', slug: 'clothes-bodysuits', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-boxer-shorts', name: 'Boxer shorts', slug: 'clothes-boxer-shorts', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-boxers', name: 'Boxers', slug: 'clothes-boxers', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-coats', name: 'Coats', slug: 'clothes-coats', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-dress-shirts', name: 'Dress shirts', slug: 'clothes-dress-shirts', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-fleece', name: 'Fleece', slug: 'clothes-fleece', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-jeans', name: 'Jeans', slug: 'clothes-jeans', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-jumpsuits-dungarees', name: 'Jumpsuits / Dungarees', slug: 'clothes-jumpsuits-dungarees', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-leggings', name: 'Leggings', slug: 'clothes-leggings', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-pyjamas-nightgowns', name: 'Pyjamas / Nightgowns', slug: 'clothes-pyjamas-nightgowns', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-shorts', name: 'Shorts', slug: 'clothes-shorts', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-socks-tights', name: 'Socks and tights', slug: 'clothes-socks-tights', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-suits-ties', name: 'Suits and Ties', slug: 'clothes-suits-ties', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-trousers', name: 'Trousers', slug: 'clothes-trousers', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    { id: 'cat-clothes-underpants-brief', name: 'Underpants / Brief', slug: 'clothes-underpants-brief', parentId: 'cat-clothes', imageUrl: '/images/categories/clothes.webp', isVisible: true },
    // Accessories sub-categories
    { id: 'cat-accessories-shoe-accessories', name: 'Shoe accessories', slug: 'accessories-shoe-accessories', parentId: 'cat-accessories', imageUrl: '/images/categories/accessories.webp', isVisible: true },
    { id: 'cat-accessories-care', name: 'Care', slug: 'accessories-care', parentId: 'cat-accessories', imageUrl: '/images/categories/accessories.webp', isVisible: true },
  ]

  await prisma.category.createMany({ data: subCategoriesData })
  console.log(`  ✓ ${categoriesData.length + subCategoriesData.length} categories seeded`)

  // ── Products ──
  const cat = {
    shoes: 'cat-shoes', sneakers: 'cat-sneakers', boots: 'cat-boots',
    sandals: 'cat-sandals', clothes: 'cat-clothes', bags: 'cat-bags',
    accessories: 'cat-accessories', exclusives: 'cat-exclusives',
    sport: 'cat-sport', luxury: 'cat-luxury', beauty: 'cat-beauty',
  }

  const brand = {
    nike: 'brand-nike', reebok: 'brand-reebok', puma: 'brand-puma',
    adidas: 'brand-adidas', nb: 'brand-nb', birkenstock: 'brand-birkenstock',
    converse: 'brand-converse', tamaris: 'brand-tamaris', vans: 'brand-vans',
    superga: 'brand-superga', geox: 'brand-geox', crocs: 'brand-crocs',
    drmartens: 'brand-dr-martens', levis: 'brand-levis', tommy: 'brand-tommy',
    llbean: 'brand-llbean', only: 'brand-only', desigual: 'brand-desigual',
  }

  const subcat = {
    shoesTrainers: 'cat-shoes-trainers',
    shoesSandals: 'cat-shoes-sandals',
    shoesMulesClogs: 'cat-shoes-mules-clogs',
    shoesFlipFlopsSlides: 'cat-shoes-flip-flops-slides',
    shoesLoafersBoatShoes: 'cat-shoes-loafers-boat-shoes',
    shoesAnkleBootsBoots: 'cat-shoes-ankle-boots-boots',
    shoesSkateShoes: 'cat-shoes-skate-shoes',
    shoesFlatShoes: 'cat-shoes-flat-shoes',
    shoesRollerShoes: 'cat-shoes-roller-shoes',
    shoesDerbyShoesBrogueShoes: 'cat-shoes-derby-shoes-brogue-shoes',
    shoesBoots: 'cat-shoes-boots',
    shoesCourtShoes: 'cat-shoes-court-shoes',
    shoesEspadrilles: 'cat-shoes-espadrilles',
    shoesSlipOns: 'cat-shoes-slip-ons',
    shoesSlippers: 'cat-shoes-slippers',
    shoesSportsShoes: 'cat-shoes-sports-shoes',
    bagsMessengerShoulderBags: 'cat-bags-messenger-shoulder-bags',
    bagsRucksacks: 'cat-bags-rucksacks',
    bagsShopperBags: 'cat-bags-shopper-bags',
    bagsBriefcases: 'cat-bags-briefcases',
    bagsComputerBags: 'cat-bags-computer-bags',
    bagsPencilCases: 'cat-bags-pencil-cases',
    bagsPouchesClutches: 'cat-bags-pouches-clutches',
    bagsSportsBags: 'cat-bags-sports-bags',
    bagsSuitcase: 'cat-bags-suitcase',
    bagsTravelBags: 'cat-bags-travel-bags',
    bagsVanityBagsToiletryBags: 'cat-bags-vanity-bags-toiletry-bags',
    bagsWalletsPurses: 'cat-bags-wallets-purses',
    clothesJackets: 'cat-clothes-jackets',
    clothesTPolo: 'cat-clothes-t-shirts-polo-shirts',
    clothesJoggersTracksuits: 'cat-clothes-joggers-tracksuits',
    clothesJumpersCardigans: 'cat-clothes-jumpers-cardigans',
    clothesSwimwear: 'cat-clothes-swimwear',
    clothesBodysuits: 'cat-clothes-bodysuits',
    clothesBoxerShorts: 'cat-clothes-boxer-shorts',
    clothesBoxers: 'cat-clothes-boxers',
    clothesCoats: 'cat-clothes-coats',
    clothesDressShirts: 'cat-clothes-dress-shirts',
    clothesFleece: 'cat-clothes-fleece',
    clothesJeans: 'cat-clothes-jeans',
    clothesJumpsuitsDungarees: 'cat-clothes-jumpsuits-dungarees',
    clothesLeggings: 'cat-clothes-leggings',
    clothesPyjamasNightgowns: 'cat-clothes-pyjamas-nightgowns',
    clothesShorts: 'cat-clothes-shorts',
    clothesSocksTights: 'cat-clothes-socks-tights',
    clothesSuitsTies: 'cat-clothes-suits-ties',
    clothesTrousers: 'cat-clothes-trousers',
    clothesUnderpantsBrief: 'cat-clothes-underpants-brief',
    accessoriesShoe: 'cat-accessories-shoe-accessories',
    accessoriesCare: 'cat-accessories-care',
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

    // ── Exclusives (Women) ──
    { id: productId('w', 19), name: 'Limited Edition Court Sneaker', slug: 'limited-court-sneaker-w', description: 'Exclusive collaboration sneaker with premium leather finish.', price: 189.99, compareAtPrice: 239.99, gender: 'women', isNew: true, isEco: false, brandId: brand.converse, categoryId: cat.exclusives },
    { id: productId('w', 20), name: 'Designer Chain-Loafers', slug: 'designer-chain-loafers', description: 'Handcrafted loafers with gold-tone chain detail.', price: 259.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.tamaris, categoryId: cat.exclusives },
    { id: productId('w', 21), name: 'Exclusive Moto Boot', slug: 'exclusive-moto-boot-w', description: 'Limited run moto boot with quilted ankle panel.', price: 229.99, compareAtPrice: 289.99, gender: 'women', isNew: true, isEco: false, brandId: brand.drmartens, categoryId: cat.exclusives },

    // ── Sport (Women) ──
    { id: productId('w', 22), name: 'Free Run 5.0', slug: 'free-run-5-w', description: 'Lightweight running shoe with responsive foam sole.', price: 119.99, compareAtPrice: 139.99, gender: 'women', isNew: true, isEco: false, brandId: brand.nike, categoryId: cat.sport },
    { id: productId('w', 23), name: 'Training Luxe Leggings', slug: 'training-luxe-leggings', description: 'High-waist compression leggings with moisture-wick fabric.', price: 69.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: true, brandId: brand.adidas, categoryId: cat.sport },
    { id: productId('w', 24), name: 'AeroSpeed Running Shoe', slug: 'aerospeed-running-w', description: 'Performance mesh running shoe with cloud cushioning.', price: 134.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.reebok, categoryId: cat.sport },

    // ── Luxury (Women) ──
    { id: productId('w', 25), name: 'Italian Leather Pump', slug: 'italian-leather-pump', description: 'Handmade stiletto pump in supple Italian calfskin.', price: 349.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.geox, categoryId: cat.luxury },
    { id: productId('w', 26), name: 'Silk Evening Clutch', slug: 'silk-evening-clutch', description: 'Luxurious silk clutch with crystal-embellished clasp.', price: 199.99, compareAtPrice: 279.99, gender: 'women', isNew: false, isEco: false, brandId: brand.desigual, categoryId: cat.luxury },
    { id: productId('w', 27), name: 'Cashmere Wrap Scarf', slug: 'cashmere-wrap-scarf', description: 'Ultra-soft cashmere scarf in classic camel tone.', price: 149.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: true, brandId: brand.llbean, categoryId: cat.luxury },

    // ── Beauty (Women) ──
    { id: productId('w', 28), name: 'Eau de Parfum Bloom', slug: 'edp-bloom', description: 'Floral fragrance with notes of jasmine and rose.', price: 89.99, compareAtPrice: 119.99, gender: 'women', isNew: true, isEco: false, brandId: brand.tommy, categoryId: cat.beauty },
    { id: productId('w', 29), name: 'Radiance Serum Set', slug: 'radiance-serum-set', description: 'Vitamin C serum with hyaluronic acid booster.', price: 64.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: true, brandId: brand.only, categoryId: cat.beauty },
    { id: productId('w', 30), name: 'Lip Color Collection', slug: 'lip-color-collection', description: 'Set of 6 long-wear lip colors in nude tones.', price: 44.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.puma, categoryId: cat.beauty },

    // ── Children ──
    { id: productId('c', 1), name: 'Kids Running Sneaker', slug: 'kids-running-sneaker', description: 'Lightweight running shoe with flexible sole for active kids.', price: 49.99, compareAtPrice: 64.99, gender: 'children', isNew: true, isEco: false, brandId: brand.nike, categoryId: cat.sneakers },
    { id: productId('c', 2), name: 'Baby First Walker', slug: 'baby-first-walker', description: 'Soft leather crib shoe with elastic ankle band.', price: 34.99, compareAtPrice: null, gender: 'children', isNew: true, isEco: false, brandId: brand.adidas, categoryId: cat.shoes },
    { id: productId('c', 3), name: 'Youth Sandal Adventure', slug: 'youth-sandal-adventure', description: 'Durable outdoor sandal with adjustable straps.', price: 39.99, compareAtPrice: null, gender: 'children', isNew: false, isEco: true, brandId: brand.birkenstock, categoryId: cat.sandals },
    { id: productId('c', 4), name: 'Kids Rain Boot', slug: 'kids-rain-boot', description: 'Colorful waterproof rain boot with pull handles.', price: 44.99, compareAtPrice: 54.99, gender: 'children', isNew: true, isEco: false, brandId: brand.crocs, categoryId: cat.boots },
    { id: productId('c', 5), name: 'Toddler Slip-On Sneaker', slug: 'toddler-slip-on', description: 'Easy-on elastic lace sneaker with cushioned insole.', price: 42.99, compareAtPrice: null, gender: 'children', isNew: false, isEco: false, brandId: brand.vans, categoryId: cat.sneakers },
    { id: productId('c', 6), name: 'Kids Graphic Tee Set', slug: 'kids-graphic-tee-set', description: 'Set of 3 cotton tees with fun animal prints.', price: 29.99, compareAtPrice: 39.99, gender: 'children', isNew: false, isEco: true, brandId: brand.only, categoryId: cat.clothes },
    { id: productId('c', 7), name: 'Childrens Backpack Dino', slug: 'childrens-backpack-dino', description: 'Dinosaur-shaped backpack with padded straps.', price: 34.99, compareAtPrice: null, gender: 'children', isNew: true, isEco: false, brandId: brand.puma, categoryId: cat.bags },
    { id: productId('c', 8), name: 'Baby Bootie Plush', slug: 'baby-bootie-plush', description: 'Soft fleece bootie with anti-slip sole.', price: 24.99, compareAtPrice: null, gender: 'children', isNew: false, isEco: true, brandId: brand.llbean, categoryId: cat.boots },
    { id: productId('c', 9), name: 'Kids Skate Shoe', slug: 'kids-skate-shoe', description: 'Reinforced toe skate shoe with padded collar.', price: 54.99, compareAtPrice: 69.99, gender: 'children', isNew: false, isEco: false, brandId: brand.converse, categoryId: cat.sneakers },
    { id: productId('c', 10), name: 'Youth Baseball Cap', slug: 'youth-baseball-cap', description: 'Adjustable cap with curved brim and logo.', price: 19.99, compareAtPrice: null, gender: 'children', isNew: true, isEco: false, brandId: brand.nike, categoryId: cat.accessories },

    // ── Children Sub‑category Products (match header dropdown ?style= links) ──
    { id: productId('c', 11), name: 'Baby Canvas Trainer', slug: 'baby-canvas-trainer', description: 'Soft canvas trainer with padded tongue for little feet.', price: 39.99, compareAtPrice: null, gender: 'children', isNew: true, isEco: false, brandId: brand.vans, categoryId: subcat.shoesTrainers },
    { id: productId('c', 12), name: 'Baby Sandal Soft Sole', slug: 'baby-sandal-soft-sole', description: 'Gentle sandal with adjustable Velcro closure.', price: 29.99, compareAtPrice: 39.99, gender: 'children', isNew: false, isEco: false, brandId: brand.birkenstock, categoryId: subcat.shoesSandals },
    { id: productId('c', 13), name: 'Baby Ankle Boot Fleece', slug: 'baby-ankle-boot-fleece', description: 'Warm fleece-lined ankle boot with easy pull handles.', price: 44.99, compareAtPrice: null, gender: 'children', isNew: true, isEco: true, brandId: brand.llbean, categoryId: subcat.shoesAnkleBootsBoots },
    { id: productId('c', 14), name: 'Baby Plush Slipper', slug: 'baby-plush-slipper', description: 'Adorable animal-face plush slipper with non-skid sole.', price: 22.99, compareAtPrice: null, gender: 'children', isNew: false, isEco: false, brandId: brand.crocs, categoryId: subcat.shoesSlippers },
    { id: productId('c', 15), name: 'Baby Flat Shoe Mary Jane', slug: 'baby-flat-mary-jane', description: 'Classic Mary Jane flat with elastic strap.', price: 34.99, compareAtPrice: 44.99, gender: 'children', isNew: false, isEco: false, brandId: brand.superga, categoryId: subcat.shoesFlatShoes },
    { id: productId('c', 16), name: 'Kids Rain Boot Puddle', slug: 'kids-rain-boot-puddle', description: 'Colorful rain boot with fun puddle-jumping grip.', price: 39.99, compareAtPrice: null, gender: 'children', isNew: true, isEco: false, brandId: brand.crocs, categoryId: subcat.shoesBoots },
    { id: productId('c', 17), name: 'Teen Flip Flop Sport', slug: 'teen-flip-flop-sport', description: 'Durable sport flip-flop with cushioned footbed.', price: 24.99, compareAtPrice: null, gender: 'children', isNew: false, isEco: false, brandId: brand.adidas, categoryId: subcat.shoesFlipFlopsSlides },
    { id: productId('c', 18), name: 'Teen Canvas Espadrille', slug: 'teen-canvas-espadrille', description: 'Lightweight canvas espadrille with jute sole.', price: 34.99, compareAtPrice: 44.99, gender: 'children', isNew: true, isEco: true, brandId: brand.superga, categoryId: subcat.shoesEspadrilles },
    { id: productId('c', 19), name: 'Kids Graphic T-Shirt', slug: 'kids-graphic-t-shirt', description: 'Fun graphic tee with dinosaur print, 100% organic cotton.', price: 19.99, compareAtPrice: null, gender: 'children', isNew: false, isEco: true, brandId: brand.only, categoryId: subcat.clothesTPolo },
    { id: productId('c', 20), name: 'Kids Fleece Zip Jacket', slug: 'kids-fleece-zip-jacket', description: 'Warm half-zip fleece jacket with high collar.', price: 39.99, compareAtPrice: 49.99, gender: 'children', isNew: true, isEco: false, brandId: brand.llbean, categoryId: subcat.clothesFleece },
    { id: productId('c', 21), name: 'Kids Winter Puffer Coat', slug: 'kids-winter-puffer-coat', description: 'Padded puffer coat with removable hood.', price: 64.99, compareAtPrice: null, gender: 'children', isNew: false, isEco: false, brandId: brand.tommy, categoryId: subcat.clothesCoats },
    { id: productId('c', 22), name: 'Kids Rucksack Dino', slug: 'kids-rucksack-dino', description: 'Dinosaur-print rucksack with padded back panel.', price: 39.99, compareAtPrice: null, gender: 'children', isNew: false, isEco: false, brandId: brand.puma, categoryId: subcat.bagsRucksacks },
    { id: productId('c', 23), name: 'Kids Messenger Shoulder Bag', slug: 'kids-messenger-bag', description: 'Adjustable messenger bag with fun patch designs.', price: 29.99, compareAtPrice: 39.99, gender: 'children', isNew: true, isEco: false, brandId: brand.nike, categoryId: subcat.bagsMessengerShoulderBags },
    { id: productId('c', 24), name: 'Kids Cotton Shorts', slug: 'kids-cotton-shorts', description: 'Comfortable cotton shorts with elastic waistband.', price: 22.99, compareAtPrice: null, gender: 'children', isNew: false, isEco: true, brandId: brand.only, categoryId: subcat.clothesShorts },

    // ── More Women's Shoes / Bags ──
    { id: productId('w', 31), name: 'Air Force 1 Shadow', slug: 'air-force-1-shadow', description: 'Double-stacked sneaker with iconic branding.', price: 129.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.nike, categoryId: cat.sneakers },
    { id: productId('w', 32), name: 'Tote Bag Natural', slug: 'tote-bag-natural', description: 'Large canvas tote with leather handles.', price: 79.99, compareAtPrice: 99.99, gender: 'women', isNew: true, isEco: true, brandId: brand.levis, categoryId: cat.bags },
    { id: productId('w', 33), name: 'Waterproof Hiking Boot', slug: 'waterproof-hiking-boot-w', description: 'Durable waterproof boot with grippy outsole.', price: 154.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.llbean, categoryId: cat.boots },
    { id: productId('w', 34), name: 'Platform Espadrille', slug: 'platform-espadrille-w', description: 'Woven espadrille with jute platform sole.', price: 69.99, compareAtPrice: 89.99, gender: 'women', isNew: false, isEco: true, brandId: brand.superga, categoryId: cat.shoes },
    { id: productId('w', 35), name: 'Leather Crossbody Bag', slug: 'leather-crossbody-w', description: 'Mini crossbody bag in pebbled leather with chain strap.', price: 109.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.tamaris, categoryId: cat.bags },

    // ── Exclusives (Men) ──
    { id: productId('m', 17), name: 'Limited Court Sneaker', slug: 'limited-court-sneaker-m', description: 'Exclusive run of premium court sneakers with leather upper.', price: 199.99, compareAtPrice: 259.99, gender: 'men', isNew: true, isEco: false, brandId: brand.nb, categoryId: cat.exclusives },
    { id: productId('m', 18), name: 'Exclusive Waxed Jacket', slug: 'exclusive-waxed-jacket', description: 'Limited edition waxed cotton jacket with quilted lining.', price: 289.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.levis, categoryId: cat.exclusives },
    { id: productId('m', 19), name: 'Designer Chelsea Boot', slug: 'designer-chelsea-boot-m', description: 'Hand-finished Chelsea boot in polished calf leather.', price: 269.99, compareAtPrice: null, gender: 'men', isNew: true, isEco: false, brandId: brand.drmartens, categoryId: cat.exclusives },

    // ── Sport (Men) ──
    { id: productId('m', 20), name: 'Ultraboost Light 2', slug: 'ultraboost-light-2', description: 'Next-gen running shoe with energy-return midsole.', price: 179.99, compareAtPrice: 209.99, gender: 'men', isNew: true, isEco: false, brandId: brand.adidas, categoryId: cat.sport },
    { id: productId('m', 21), name: 'Dri-FIT Training Tee', slug: 'drifit-training-tee', description: 'Moisture-wicking training shirt with anti-odor tech.', price: 39.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.nike, categoryId: cat.sport },
    { id: productId('m', 22), name: 'Trail Running GTX', slug: 'trail-running-gtx', description: 'Gore-Tex trail runner with aggressive tread pattern.', price: 159.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.reebok, categoryId: cat.sport },

    // ── Luxury (Men) ──
    { id: productId('m', 23), name: 'Italian Oxford Brogue', slug: 'italian-oxford-brogue', description: 'Hand-stitched brogue in premium Cordovan leather.', price: 429.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.geox, categoryId: cat.luxury },
    { id: productId('m', 24), name: 'Leather Travel Duffle', slug: 'leather-travel-duffle', description: 'Full-grain leather duffel bag with brass hardware.', price: 349.99, compareAtPrice: 449.99, gender: 'men', isNew: true, isEco: false, brandId: brand.tommy, categoryId: cat.luxury },
    { id: productId('m', 25), name: 'Merino Wool Suit', slug: 'merino-wool-suit', description: 'Two-button suit in Super 150s merino wool.', price: 599.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: true, brandId: brand.tommy, categoryId: cat.luxury },

    // ── Beauty (Men) ──
    { id: productId('m', 26), name: 'Eau de Toilette Sport', slug: 'edt-sport', description: 'Fresh aquatic fragrance with citrus and cedar notes.', price: 74.99, compareAtPrice: 94.99, gender: 'men', isNew: true, isEco: false, brandId: brand.puma, categoryId: cat.beauty },
    { id: productId('m', 27), name: 'Beard Care Kit', slug: 'beard-care-kit', description: 'Organic beard oil, balm, and brush set.', price: 49.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: true, brandId: brand.only, categoryId: cat.beauty },
    { id: productId('m', 28), name: 'Face Shield SPF 50', slug: 'face-shield-spf50', description: 'Mattifying sun protection with anti-aging complex.', price: 34.99, compareAtPrice: null, gender: 'men', isNew: true, isEco: false, brandId: brand.birkenstock, categoryId: cat.beauty },

    // ── More Men's Shoes / Accessories ──
    { id: productId('m', 29), name: 'NMD_R1 Primeknit', slug: 'nmd-r1-primeknit', description: 'Modern sneaker with knit upper and boost midsole.', price: 149.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: false, brandId: brand.adidas, categoryId: cat.sneakers },
    { id: productId('m', 30), name: 'Leather Bifold Wallet', slug: 'leather-bifold-wallet', description: 'Slim bifold wallet with RFID blocking.', price: 59.99, compareAtPrice: 79.99, gender: 'men', isNew: false, isEco: false, brandId: brand.tommy, categoryId: cat.accessories },
    { id: productId('m', 31), name: 'Ranger Waterproof Boot', slug: 'ranger-waterproof-boot', description: 'Full-grain waterproof boot with Vibram outsole.', price: 189.99, compareAtPrice: null, gender: 'men', isNew: true, isEco: false, brandId: brand.llbean, categoryId: cat.boots },
    { id: productId('m', 32), name: 'Arizona Slide Sandal', slug: 'arizona-slide-m', description: 'Classic two-strap sandal with cork footbed.', price: 89.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: true, brandId: brand.birkenstock, categoryId: cat.sandals },
    { id: productId('m', 33), name: 'Relaxed Fit Chino', slug: 'relaxed-fit-chino', description: 'Stretch cotton chino in classic khaki.', price: 59.99, compareAtPrice: 74.99, gender: 'men', isNew: false, isEco: false, brandId: brand.levis, categoryId: cat.clothes },
    { id: productId('m', 34), name: 'Canvas Messenger Bag', slug: 'canvas-messenger-bag', description: 'Vintage-style canvas messenger with padded laptop compartment.', price: 89.99, compareAtPrice: null, gender: 'men', isNew: false, isEco: true, brandId: brand.puma, categoryId: cat.bags },
    { id: productId('m', 35), name: 'Graphic Logo Hoodie', slug: 'graphic-logo-hoodie-m', description: 'Heavyweight fleece hoodie with embroidered logo.', price: 74.99, compareAtPrice: null, gender: 'men', isNew: true, isEco: false, brandId: brand.nike, categoryId: cat.clothes },

    // ── More Unisex Products ──
    { id: productId('u', 3), name: 'Insulated Water Bottle', slug: 'insulated-water-bottle', description: 'Stainless steel bottle keeps drinks cold 24h.', price: 34.99, compareAtPrice: null, gender: 'unisex', isNew: false, isEco: true, brandId: brand.nike, categoryId: cat.sport },
    { id: productId('u', 4), name: 'Premium Card Holder', slug: 'premium-card-holder', description: 'Minimalist leather card case with RFID protection.', price: 44.99, compareAtPrice: 59.99, gender: 'unisex', isNew: false, isEco: false, brandId: brand.tommy, categoryId: cat.luxury },
    { id: productId('u', 5), name: 'Exclusive Dad Cap', slug: 'exclusive-dad-cap', description: 'Curved brim cap with embroidered limited logo.', price: 39.99, compareAtPrice: null, gender: 'unisex', isNew: true, isEco: false, brandId: brand.adidas, categoryId: cat.exclusives },
    { id: productId('u', 6), name: 'Wellness Gift Set', slug: 'wellness-gift-set', description: 'Curated set of organic body care essentials.', price: 54.99, compareAtPrice: null, gender: 'unisex', isNew: false, isEco: true, brandId: brand.only, categoryId: cat.beauty },
    { id: productId('u', 7), name: 'Fresh Foam Runner', slug: 'fresh-foam-runner', description: 'Plush neutral running shoe with Fresh Foam midsole.', price: 109.99, compareAtPrice: 134.99, gender: 'unisex', isNew: false, isEco: false, brandId: brand.nb, categoryId: cat.sneakers },
    { id: productId('u', 8), name: 'Recycled Canvas Backpack', slug: 'recycled-canvas-backpack', description: 'Eco-conscious backpack made from recycled materials.', price: 69.99, compareAtPrice: null, gender: 'unisex', isNew: false, isEco: true, brandId: brand.llbean, categoryId: cat.bags },
    { id: productId('u', 9), name: 'Merino Beanie', slug: 'merino-beanie', description: 'Fine merino wool beanie with ribbed cuff.', price: 29.99, compareAtPrice: null, gender: 'unisex', isNew: true, isEco: true, brandId: brand.llbean, categoryId: cat.accessories },
    { id: productId('u', 10), name: 'Slide Sandal Eco', slug: 'slide-sandal-eco', description: 'Lightweight EVA slide made with 30% recycled material.', price: 34.99, compareAtPrice: null, gender: 'unisex', isNew: false, isEco: true, brandId: brand.crocs, categoryId: cat.sandals },

    // ── Sub-category Products (Women) ──
    // Shoes sub-items
    { id: productId('w', 36), name: 'Canvas Lace Trainer', slug: 'canvas-lace-trainer', description: 'Lightweight canvas trainer with cushioned sole.', price: 64.99, compareAtPrice: 79.99, gender: 'women', isNew: true, isEco: false, brandId: brand.vans, categoryId: subcat.shoesTrainers },
    { id: productId('w', 37), name: 'Retro Runner Trainer', slug: 'retro-runner-trainer', description: 'Retro-style runner with comfortable cushioning.', price: 89.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: true, brandId: brand.nb, categoryId: subcat.shoesTrainers },
    { id: productId('w', 38), name: 'Woven Leather Sandal', slug: 'woven-leather-sandal', description: 'Hand-woven leather sandal with adjustable buckle.', price: 79.99, compareAtPrice: 99.99, gender: 'women', isNew: false, isEco: false, brandId: brand.birkenstock, categoryId: subcat.shoesSandals },
    { id: productId('w', 39), name: 'Block Heel Mule', slug: 'block-heel-mule', description: 'Sleek mule with block heel and pointed toe.', price: 74.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.tamaris, categoryId: subcat.shoesMulesClogs },
    { id: productId('w', 40), name: 'Comfort Slide Flip-Flop', slug: 'comfort-slide-flipflop', description: 'Soft cushioned slide with thong detail.', price: 29.99, compareAtPrice: 39.99, gender: 'women', isNew: false, isEco: false, brandId: brand.crocs, categoryId: subcat.shoesFlipFlopsSlides },
    { id: productId('w', 41), name: 'Leather Penny Loafer', slug: 'leather-penny-loafer', description: 'Classic penny loafer in polished leather.', price: 99.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.geox, categoryId: subcat.shoesLoafersBoatShoes },
    { id: productId('w', 42), name: 'Suede Ankle Boot', slug: 'suede-ankle-boot-w', description: 'Chic suede ankle boot with inside zip.', price: 119.99, compareAtPrice: 149.99, gender: 'women', isNew: false, isEco: false, brandId: brand.drmartens, categoryId: subcat.shoesAnkleBootsBoots },
    { id: productId('w', 43), name: 'Low Top Skate Shoe', slug: 'low-top-skate-shoe', description: 'Durable skate shoe with reinforced toe cap.', price: 69.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.vans, categoryId: subcat.shoesSkateShoes },
    { id: productId('w', 44), name: 'Ballerina Flat', slug: 'ballerina-flat', description: 'Comfortable ballet flat with bow detail.', price: 54.99, compareAtPrice: 69.99, gender: 'women', isNew: true, isEco: false, brandId: brand.superga, categoryId: subcat.shoesFlatShoes },
    { id: productId('w', 45), name: 'Fitness Roller Shoe', slug: 'fitness-roller-shoe', description: 'Multi-purpose roller shoe for fitness skating.', price: 89.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.reebok, categoryId: subcat.shoesRollerShoes },
    { id: productId('w', 46), name: 'Classic Brogue Oxford', slug: 'classic-brogue-oxford', description: 'Timeless brogue oxford with perforated detailing.', price: 109.99, compareAtPrice: 139.99, gender: 'women', isNew: false, isEco: false, brandId: brand.geox, categoryId: subcat.shoesDerbyShoesBrogueShoes },
    { id: productId('w', 47), name: 'Leather Chelsea Boot', slug: 'leather-chelsea-boot-w', description: 'Sleek Chelsea boot with elastic gusset.', price: 139.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.drmartens, categoryId: subcat.shoesBoots },
    { id: productId('w', 48), name: 'Stiletto Court Shoe', slug: 'stiletto-court-shoe', description: 'Elegant stiletto heel court shoe with pointed toe.', price: 89.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.tamaris, categoryId: subcat.shoesCourtShoes },
    { id: productId('w', 49), name: 'Wedge Espadrille', slug: 'wedge-espadrille-w', description: 'Braided wedge espadrille with canvas upper.', price: 59.99, compareAtPrice: 74.99, gender: 'women', isNew: false, isEco: true, brandId: brand.superga, categoryId: subcat.shoesEspadrilles },
    { id: productId('w', 50), name: 'Canvas Slip-On', slug: 'canvas-slip-on-w', description: 'Easy slip-on with elastic side panels.', price: 44.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.vans, categoryId: subcat.shoesSlipOns },
    { id: productId('w', 51), name: 'Fleece House Slipper', slug: 'fleece-house-slipper', description: 'Cozy fleece slipper with non-slip sole.', price: 34.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: true, brandId: brand.llbean, categoryId: subcat.shoesSlippers },
    { id: productId('w', 52), name: 'Performance Sports Shoe', slug: 'performance-sports-shoe', description: 'Multi-sport training shoe with responsive cushioning.', price: 99.99, compareAtPrice: 129.99, gender: 'women', isNew: false, isEco: false, brandId: brand.nike, categoryId: subcat.shoesSportsShoes },

    // Bags sub-items
    { id: productId('w', 53), name: 'Leather Messenger Bag', slug: 'leather-messenger-w', description: 'Genuine leather messenger bag with crossbody strap.', price: 119.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.desigual, categoryId: subcat.bagsMessengerShoulderBags },
    { id: productId('w', 54), name: 'Nylon Rucksack', slug: 'nylon-rucksack', description: 'Lightweight nylon rucksack with drawstring closure.', price: 59.99, compareAtPrice: 79.99, gender: 'women', isNew: true, isEco: false, brandId: brand.puma, categoryId: subcat.bagsRucksacks },
    { id: productId('w', 55), name: 'Canvas Shopper Tote', slug: 'canvas-shopper-tote', description: 'Spacious canvas tote with reinforced handles.', price: 49.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: true, brandId: brand.llbean, categoryId: subcat.bagsShopperBags },
    { id: productId('w', 56), name: 'Slim Briefcase', slug: 'slim-briefcase', description: 'Professional slim briefcase with laptop compartment.', price: 89.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.tommy, categoryId: subcat.bagsBriefcases },
    { id: productId('w', 57), name: 'Padded Laptop Bag', slug: 'padded-laptop-bag', description: 'Protective padded laptop bag with multiple pockets.', price: 74.99, compareAtPrice: 94.99, gender: 'women', isNew: true, isEco: false, brandId: brand.nike, categoryId: subcat.bagsComputerBags },
    { id: productId('w', 58), name: 'Canvas Pencil Case', slug: 'canvas-pencil-case', description: 'Vintage-style canvas pencil case with zip closure.', price: 19.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: true, brandId: brand.llbean, categoryId: subcat.bagsPencilCases },
    { id: productId('w', 59), name: 'Silk Evening Pouch', slug: 'silk-evening-pouch', description: 'Luxurious silk clutch pouch with chain strap.', price: 69.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.desigual, categoryId: subcat.bagsPouchesClutches },
    { id: productId('w', 60), name: 'Gym Duffle Bag', slug: 'gym-duffle-bag', description: 'Spacious duffle with separate shoe compartment.', price: 64.99, compareAtPrice: 84.99, gender: 'women', isNew: true, isEco: false, brandId: brand.adidas, categoryId: subcat.bagsSportsBags },
    { id: productId('w', 61), name: 'Hard Shell Suitcase', slug: 'hard-shell-suitcase', description: 'Durable hardshell suitcase with spinner wheels.', price: 149.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.tommy, categoryId: subcat.bagsSuitcase },
    { id: productId('w', 62), name: 'Weekender Travel Bag', slug: 'weekender-travel-bag', description: 'Spacious weekender bag with padded shoulder strap.', price: 79.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.puma, categoryId: subcat.bagsTravelBags },
    { id: productId('w', 63), name: 'Cosmetic Toiletry Bag', slug: 'cosmetic-toiletry-bag', description: 'Waterproof toiletry bag with hanging hook.', price: 34.99, compareAtPrice: 44.99, gender: 'women', isNew: true, isEco: false, brandId: brand.only, categoryId: subcat.bagsVanityBagsToiletryBags },
    { id: productId('w', 64), name: 'Leather Zip Wallet', slug: 'leather-zip-wallet', description: 'Compact leather wallet with zip-around closure.', price: 49.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.tommy, categoryId: subcat.bagsWalletsPurses },

    // Clothes sub-items
    { id: productId('w', 65), name: 'Denim Trucker Jacket', slug: 'denim-trucker-jacket-w', description: 'Classic denim jacket with button front.', price: 89.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.levis, categoryId: subcat.clothesJackets },
    { id: productId('w', 66), name: 'Cotton Crew Neck Tee', slug: 'cotton-crew-neck-tee', description: 'Soft cotton tee with ribbed crew neckline.', price: 29.99, compareAtPrice: 39.99, gender: 'women', isNew: true, isEco: false, brandId: brand.tommy, categoryId: subcat.clothesTPolo },
    { id: productId('w', 67), name: 'French Terry Joggers', slug: 'french-terry-joggers', description: 'Comfortable french terry joggers with elastic cuffs.', price: 54.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.nike, categoryId: subcat.clothesJoggersTracksuits },
    { id: productId('w', 68), name: 'Knit Cardigan', slug: 'knit-cardigan-w', description: 'Chunky knit cardigan with button front.', price: 69.99, compareAtPrice: 89.99, gender: 'women', isNew: false, isEco: true, brandId: brand.only, categoryId: subcat.clothesJumpersCardigans },
    { id: productId('w', 69), name: 'Striped Bikini Set', slug: 'striped-bikini-set', description: 'Classic striped bikini with adjustable straps.', price: 44.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.puma, categoryId: subcat.clothesSwimwear },
    { id: productId('w', 70), name: 'Ribbed Bodysuit', slug: 'ribbed-bodysuit', description: 'Stretchy ribbed bodysuit with snap closure.', price: 34.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.only, categoryId: subcat.clothesBodysuits },
    { id: productId('w', 71), name: 'Satin Boxer Short', slug: 'satin-boxer-short', description: 'Soft satin boxer shorts with elastic waistband.', price: 24.99, compareAtPrice: 34.99, gender: 'women', isNew: false, isEco: false, brandId: brand.tommy, categoryId: subcat.clothesBoxerShorts },
    { id: productId('w', 72), name: 'Cotton Boxers', slug: 'cotton-boxers-w', description: 'Breathable cotton boxers with logo waistband.', price: 22.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.tommy, categoryId: subcat.clothesBoxers },
    { id: productId('w', 73), name: 'Wool Blend Coat', slug: 'wool-blend-coat-w', description: 'Elegant wool blend coat with notched lapel.', price: 189.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.llbean, categoryId: subcat.clothesCoats },
    { id: productId('w', 74), name: 'Oxford Button Down', slug: 'oxford-button-down', description: 'Classic button-down oxford shirt in cotton.', price: 49.99, compareAtPrice: 64.99, gender: 'women', isNew: false, isEco: false, brandId: brand.tommy, categoryId: subcat.clothesDressShirts },
    { id: productId('w', 75), name: 'Half Zip Fleece', slug: 'half-zip-fleece', description: 'Cozy half-zip fleece with stand collar.', price: 59.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.llbean, categoryId: subcat.clothesFleece },
    { id: productId('w', 76), name: 'Slim Straight Jeans', slug: 'slim-straight-jeans-w', description: 'Slim straight leg jeans in medium wash.', price: 79.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.levis, categoryId: subcat.clothesJeans },
    { id: productId('w', 77), name: 'Floral Jumpsuit', slug: 'floral-jumpsuit', description: 'Floral print jumpsuit with wrap waist.', price: 74.99, compareAtPrice: 94.99, gender: 'women', isNew: false, isEco: false, brandId: brand.desigual, categoryId: subcat.clothesJumpsuitsDungarees },
    { id: productId('w', 78), name: 'High Waist Leggings', slug: 'high-waist-leggings', description: 'High-waist compression leggings with hidden pocket.', price: 44.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.nike, categoryId: subcat.clothesLeggings },
    { id: productId('w', 79), name: 'Cotton Pyjama Set', slug: 'cotton-pyjama-set', description: 'Soft cotton pyjama set with button-down top.', price: 39.99, compareAtPrice: 49.99, gender: 'women', isNew: false, isEco: true, brandId: brand.only, categoryId: subcat.clothesPyjamasNightgowns },
    { id: productId('w', 80), name: 'Denim Cutoff Shorts', slug: 'denim-cutoff-shorts', description: 'Casual denim cutoff shorts with frayed hem.', price: 44.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.levis, categoryId: subcat.clothesShorts },
    { id: productId('w', 81), name: 'Knee High Socks', slug: 'knee-high-socks', description: 'Cotton blend knee-high socks in assorted colors.', price: 14.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.adidas, categoryId: subcat.clothesSocksTights },
    { id: productId('w', 82), name: 'Tweed Suit Blazer', slug: 'tweed-suit-blazer', description: 'Tailored tweed blazer with gold buttons.', price: 129.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: false, brandId: brand.desigual, categoryId: subcat.clothesSuitsTies },
    { id: productId('w', 83), name: 'Wide Leg Trousers', slug: 'wide-leg-trousers-w', description: 'Flow wide leg trousers with pleated front.', price: 69.99, compareAtPrice: 89.99, gender: 'women', isNew: false, isEco: false, brandId: brand.only, categoryId: subcat.clothesTrousers },
    { id: productId('w', 84), name: 'Cotton Bikini Brief', slug: 'cotton-bikini-brief', description: 'Soft cotton bikini brief with lace trim.', price: 16.99, compareAtPrice: null, gender: 'women', isNew: true, isEco: false, brandId: brand.tommy, categoryId: subcat.clothesUnderpantsBrief },

    // Accessories sub-items
    { id: productId('w', 85), name: 'Shoe Care Kit', slug: 'shoe-care-kit', description: 'Complete shoe care set with polish and brush.', price: 24.99, compareAtPrice: 34.99, gender: 'women', isNew: false, isEco: false, brandId: brand.llbean, categoryId: subcat.accessoriesShoe },
    { id: productId('w', 86), name: 'Leather Conditioner', slug: 'leather-conditioner', description: 'Premium leather conditioner for shoes and bags.', price: 19.99, compareAtPrice: null, gender: 'women', isNew: false, isEco: true, brandId: brand.geox, categoryId: subcat.accessoriesCare },
  ]

  await prisma.product.createMany({ data: productsData.map(p => ({ ...p, stock: 50 })) })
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
    'c-1': ['/images/products/product-c-1.jpg'],
    'c-2': ['/images/products/product-c-2.jpg'],
    'c-3': ['/images/products/product-c-3.jpg'],
    'c-4': ['/images/products/product-c-4.jpg'],
    'c-5': ['/images/products/product-c-5.jpg'],
    'c-6': ['/images/products/product-c-6.jpg'],
    'c-7': ['/images/products/product-c-7.jpg'],
    'c-8': ['/images/products/product-c-8.jpg'],
    'c-9': ['/images/products/product-c-9.jpg'],
    'c-10': ['/images/products/product-c-10.jpg'],
    'c-11': ['/images/products/product-c-11.jpg'],
    'c-12': ['/images/products/product-c-12.jpg'],
    'c-13': ['/images/products/product-c-13.jpg'],
    'c-14': ['/images/products/product-c-14.jpg'],
    'c-15': ['/images/products/product-c-15.jpg'],
    'c-16': ['/images/products/product-c-16.jpg'],
    'c-17': ['/images/products/product-c-17.jpg'],
    'c-18': ['/images/products/product-c-18.jpg'],
    'c-19': ['/images/products/product-c-19.jpg'],
    'c-20': ['/images/products/product-c-20.jpg'],
    'c-21': ['/images/products/product-c-21.jpg'],
    'c-22': ['/images/products/product-c-22.jpg'],
    'c-23': ['/images/products/product-c-23.jpg'],
    'c-24': ['/images/products/product-c-24.jpg'],
    'w-19': ['/images/products/product-w-19.jpg', '/images/products/product-w-19alt.jpg'],
    'w-20': ['/images/products/product-w-20.jpg'],
    'w-21': ['/images/products/product-w-21.jpg'],
    'w-22': ['/images/products/product-w-22.jpg', '/images/products/product-w-22alt.jpg'],
    'w-23': ['/images/products/product-w-23.jpg'],
    'w-24': ['/images/products/product-w-24.jpg'],
    'w-25': ['/images/products/product-w-25.jpg'],
    'w-26': ['/images/products/product-w-26.jpg'],
    'w-27': ['/images/products/product-w-27.jpg'],
    'w-28': ['/images/products/product-w-28.jpg', '/images/products/product-w-28alt.jpg'],
    'w-29': ['/images/products/product-w-29.jpg'],
    'w-30': ['/images/products/product-w-30.jpg'],
    'w-31': ['/images/products/product-w-31.jpg'],
    'w-32': ['/images/products/product-w-32.jpg'],
    'w-33': ['/images/products/product-w-33.jpg'],
    'w-34': ['/images/products/product-w-34.jpg'],
    'w-35': ['/images/products/product-w-35.jpg'],
    'm-17': ['/images/products/product-m-17.jpg', '/images/products/product-m-17alt.jpg'],
    'm-18': ['/images/products/product-m-18.jpg'],
    'm-19': ['/images/products/product-m-19.jpg'],
    'm-20': ['/images/products/product-m-20.jpg', '/images/products/product-m-20alt.jpg'],
    'm-21': ['/images/products/product-m-21.jpg'],
    'm-22': ['/images/products/product-m-22.jpg'],
    'm-23': ['/images/products/product-m-23.jpg'],
    'm-24': ['/images/products/product-m-24.jpg'],
    'm-25': ['/images/products/product-m-25.jpg'],
    'm-26': ['/images/products/product-m-26.jpg', '/images/products/product-m-26alt.jpg'],
    'm-27': ['/images/products/product-m-27.jpg'],
    'm-28': ['/images/products/product-m-28.jpg'],
    'm-29': ['/images/products/product-m-29.jpg'],
    'm-30': ['/images/products/product-m-30.jpg'],
    'm-31': ['/images/products/product-m-31.jpg'],
    'm-32': ['/images/products/product-m-32.jpg'],
    'm-33': ['/images/products/product-m-33.jpg'],
    'm-34': ['/images/products/product-m-34.jpg'],
    'm-35': ['/images/products/product-m-35.jpg'],
    'u-3': ['/images/products/product-u-3.jpg'],
    'u-4': ['/images/products/product-u-4.jpg'],
    'u-5': ['/images/products/product-u-5.jpg'],
    'u-6': ['/images/products/product-u-6.jpg'],
    'u-7': ['/images/products/product-u-7.jpg', '/images/products/product-u-7alt.jpg'],
    'u-8': ['/images/products/product-u-8.jpg'],
    'u-9': ['/images/products/product-u-9.jpg'],
    'u-10': ['/images/products/product-u-10.jpg'],
    'w-36': ['/images/products/product-w-36.jpg'],
    'w-37': ['/images/products/product-w-37.jpg'],
    'w-38': ['/images/products/product-w-38.jpg'],
    'w-39': ['/images/products/product-w-39.jpg'],
    'w-40': ['/images/products/product-w-40.jpg'],
    'w-41': ['/images/products/product-w-41.jpg'],
    'w-42': ['/images/products/product-w-42.jpg'],
    'w-43': ['/images/products/product-w-43.jpg'],
    'w-44': ['/images/products/product-w-44.jpg'],
    'w-45': ['/images/products/product-w-45.jpg'],
    'w-46': ['/images/products/product-w-46.jpg'],
    'w-47': ['/images/products/product-w-47.jpg'],
    'w-48': ['/images/products/product-w-48.jpg'],
    'w-49': ['/images/products/product-w-49.jpg'],
    'w-50': ['/images/products/product-w-50.jpg'],
    'w-51': ['/images/products/product-w-51.jpg'],
    'w-52': ['/images/products/product-w-52.jpg'],
    'w-53': ['/images/products/product-w-53.jpg'],
    'w-54': ['/images/products/product-w-54.jpg'],
    'w-55': ['/images/products/product-w-55.jpg'],
    'w-56': ['/images/products/product-w-56.jpg'],
    'w-57': ['/images/products/product-w-57.jpg'],
    'w-58': ['/images/products/product-w-58.jpg'],
    'w-59': ['/images/products/product-w-59.jpg'],
    'w-60': ['/images/products/product-w-60.jpg'],
    'w-61': ['/images/products/product-w-61.jpg'],
    'w-62': ['/images/products/product-w-62.jpg'],
    'w-63': ['/images/products/product-w-63.jpg'],
    'w-64': ['/images/products/product-w-64.jpg'],
    'w-65': ['/images/products/product-w-65.jpg'],
    'w-66': ['/images/products/product-w-66.jpg'],
    'w-67': ['/images/products/product-w-67.jpg'],
    'w-68': ['/images/products/product-w-68.jpg'],
    'w-69': ['/images/products/product-w-69.jpg'],
    'w-70': ['/images/products/product-w-70.jpg'],
    'w-71': ['/images/products/product-w-71.jpg'],
    'w-72': ['/images/products/product-w-72.jpg'],
    'w-73': ['/images/products/product-w-73.jpg'],
    'w-74': ['/images/products/product-w-74.jpg'],
    'w-75': ['/images/products/product-w-75.jpg'],
    'w-76': ['/images/products/product-w-76.jpg'],
    'w-77': ['/images/products/product-w-77.jpg'],
    'w-78': ['/images/products/product-w-78.jpg'],
    'w-79': ['/images/products/product-w-79.jpg'],
    'w-80': ['/images/products/product-w-80.jpg'],
    'w-81': ['/images/products/product-w-81.jpg'],
    'w-82': ['/images/products/product-w-82.jpg'],
    'w-83': ['/images/products/product-w-83.jpg'],
    'w-84': ['/images/products/product-w-84.jpg'],
    'w-85': ['/images/products/product-w-85.jpg'],
    'w-86': ['/images/products/product-w-86.jpg'],
  }

  const allImageData = []
  for (const [key, urls] of Object.entries(imageUrls)) {
    const pid = `prod-${key}`
    for (let i = 0; i < urls.length; i++) {
      allImageData.push({
        id: `img-${key}-${i}`,
        url: urls[i],
        alt: `Product image ${i + 1}`,
        sortOrder: i,
        productId: pid,
      })
    }
  }
  await prisma.productImage.createMany({ data: allImageData })
  console.log(`  ✓ ${allImageData.length} product images seeded`)

  // ── Banners (homepage hero banners) ──
  const bannersData = [
    { id: 'banner-1', title: 'Bags Collection', subtitle: 'Discover our latest arrivals', image: '/images/banners/bags.jpg', buttonText: 'Shop Now', buttonColor: '#c30040', link: '/women/bags', sortOrder: 0 },
    { id: 'banner-2', title: 'Dream in Green', subtitle: 'Eco-friendly fashion', image: '/images/banners/green.jpg', buttonText: 'Discover', buttonColor: '#363636', link: '/women/clothes', sortOrder: 1 },
    { id: 'banner-3', title: 'EMINENCE', subtitle: 'Premium selection', image: '/images/banners/eminence.jpg', buttonText: 'Explore', buttonColor: '#c30040', link: '/men', sortOrder: 2 },
    { id: 'banner-4', title: 'Moony Mood', subtitle: 'New season styles', image: '/images/banners/moony.jpg', buttonText: 'Shop', buttonColor: '#363636', link: '/women', sortOrder: 3 },
    { id: 'banner-5', title: 'Carlington', subtitle: 'Timeless elegance', image: '/images/banners/carlington.jpg', buttonText: 'View', buttonColor: '#c30040', link: '/men/shoes', sortOrder: 4 },
  ]

  await prisma.banner.createMany({ data: bannersData })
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

  await prisma.influencer.createMany({ data: influencersData })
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

  await prisma.trend.createMany({ data: trendsData })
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

  await prisma.homeBrand.createMany({ data: homeBrandsData })
  console.log(`  ✓ ${homeBrandsData.length} home brands seeded`)

  // ── Assign colors and sizes to products (so colour/size filters have data) ──
  const shoeCats = ['cat-shoes', 'cat-sneakers', 'cat-boots', 'cat-sandals', 'cat-sport', 'cat-exclusives', 'cat-luxury',
    'cat-shoes-trainers', 'cat-shoes-sandals', 'cat-shoes-mules-clogs', 'cat-shoes-flip-flops-slides',
    'cat-shoes-loafers-boat-shoes', 'cat-shoes-ankle-boots-boots', 'cat-shoes-skate-shoes',
    'cat-shoes-flat-shoes', 'cat-shoes-roller-shoes', 'cat-shoes-derby-shoes-brogue-shoes',
    'cat-shoes-boots', 'cat-shoes-court-shoes', 'cat-shoes-espadrilles', 'cat-shoes-slip-ons',
    'cat-shoes-slippers', 'cat-shoes-sports-shoes']
  const clothingCats = ['cat-clothes',
    'cat-clothes-jackets', 'cat-clothes-t-shirts-polo-shirts', 'cat-clothes-joggers-tracksuits',
    'cat-clothes-jumpers-cardigans', 'cat-clothes-swimwear', 'cat-clothes-bodysuits',
    'cat-clothes-boxer-shorts', 'cat-clothes-boxers', 'cat-clothes-coats', 'cat-clothes-dress-shirts',
    'cat-clothes-fleece', 'cat-clothes-jeans', 'cat-clothes-jumpsuits-dungarees', 'cat-clothes-leggings',
    'cat-clothes-pyjamas-nightgowns', 'cat-clothes-shorts', 'cat-clothes-socks-tights', 'cat-clothes-suits-ties',
    'cat-clothes-trousers', 'cat-clothes-underpants-brief']
  const allProducts = await prisma.product.findMany()
  const colors = ['black', 'white', 'blue', 'brown', 'grey', 'red', 'green', 'beige', 'pink', 'navy', 'burgundy', 'purple', 'gold', 'silver']
  const productUpdates = allProducts.map((p) => {
    const color = colors[Math.floor(Math.random() * colors.length)]
    let size = null
    if (shoeCats.includes(p.categoryId)) {
      const shoeSizes = p.gender === 'children' ? [28,29,30,31,32,33,34,35,36]
        : p.gender === 'women' ? [36,37,38,39,40,41,42]
        : [39,40,41,42,43,44,45]
      size = String(shoeSizes[Math.floor(Math.random() * shoeSizes.length)])
    } else if (clothingCats.includes(p.categoryId)) {
      const clothingSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
      size = clothingSizes[Math.floor(Math.random() * clothingSizes.length)]
    }
    if (color !== p.color || size !== p.size) {
      return prisma.product.update({ where: { id: p.id }, data: { color, size } })
    }
    return null
  }).filter(Boolean)
  if (productUpdates.length > 0) {
    const chunkSize = 25
    for (let i = 0; i < productUpdates.length; i += chunkSize) {
      await prisma.$transaction(productUpdates.slice(i, i + chunkSize), { timeout: 120000 })
    }
  }
  console.log(`  ✓ ${productUpdates.length} products assigned color/size`)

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
