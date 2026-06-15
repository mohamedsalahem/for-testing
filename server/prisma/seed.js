const { Pool } = require('pg')
const { PrismaClient } = require('@prisma/client')
const { PrismaPg } = require('@prisma/adapter-pg')
require('dotenv').config()

const connectionString = process.env.DATABASE_URL
const pool = connectionString
  ? new Pool({ connectionString, ssl: { rejectUnauthorized: false } })
  : undefined
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // ── Products (29 items from routes/products.js) ──
  const products = [
    { id: 8019, name: 'Arizona', brandName: 'BIRKENSTOCK', category: 'shoes', image: 'https://photos6.spartoo.net/photos/801/8019/8019_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/801/8019/8019_150_B.jpg', price: 137.00, gender: 'women', link: '/BIRKENSTOCK-Arizona-x8019.php' },
    { id: 1562, name: 'CHUCK TAYLOR ALL STAR CORE OX', brandName: 'Converse', category: 'shoes', image: 'https://photos6.spartoo.net/photos/156/1562/1562_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/156/1562/1562_150_B.jpg', price: 107.00, gender: 'women', link: '/Converse-CHUCK-TAYLOR-ALL-STAR-CORE-OX-x1562.php' },
    { id: 175733, name: 'CLASSIC', brandName: 'Crocs', category: 'shoes', image: 'https://photos6.spartoo.net/photos/175/175733/175733_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/175/175733/175733_150_B.jpg', price: 83.00, gender: 'unisex', link: '/Crocs-CLASSIC-x175733.php' },
    { id: 27420951, name: 'RIO DE JANEIRO', brandName: 'Cacatoès', category: 'shoes', image: 'https://photos6.spartoo.net/photos/274/27420951/27420951_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/274/27420951/27420951_150_B.jpg', price: 53.00, gender: 'women', link: '/Cacatoes-RIO-DE-JANEIRO-x27420951.php' },
    { id: 6008, name: '2750 CLASSIC', brandName: 'Superga', category: 'shoes', image: 'https://photos6.spartoo.net/photos/600/6008/6008_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/600/6008/6008_150_B.jpg', price: 113.00, gender: 'women', link: '/Superga-2750-CLASSIC-x6008.php' },
    { id: 39512, name: 'Classic Slip-On', brandName: 'Vans', category: 'shoes', image: 'https://photos6.spartoo.net/photos/395/39512/39512_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/395/39512/39512_150_B.jpg', price: 121.00, gender: 'unisex', link: '/Vans-Classic-Slip-On-x39512.php' },
    { id: 29130767, name: 'ASMILO', brandName: 'Citrouille et Compagnie', category: 'shoes', image: 'https://photos6.spartoo.net/photos/291/29130767/29130767_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/291/29130767/29130767_150_B.jpg', price: 53.00, gender: 'children', link: '/Citrouille-et-Compagnie-ASMILO-x29130767.php' },
    { id: 22916207, name: 'MAYA', brandName: 'Semerdjian', category: 'shoes', image: 'https://photos6.spartoo.net/photos/229/22916207/22916207_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/229/22916207/22916207_150_B.jpg', price: 196.00, gender: 'women', link: '/Semerdjian-MAYA-x22916207.php' },
    { id: 28720958, name: 'Blaire Black Athena', brandName: 'Dr. Martens', category: 'shoes', image: 'https://photos6.spartoo.net/photos/287/28720958/28720958_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/287/28720958/28720958_150_B.jpg', price: 196.00, gender: 'women', link: '/Dr.-Martens-Blaire-Black-Athena-x28720958.php' },
    { id: 18723744, name: 'GLOBEK', brandName: 'TBS', category: 'shoes', image: 'https://photos6.spartoo.net/photos/187/18723744/18723744_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/187/18723744/18723744_150_B.jpg', price: 212.00, gender: 'women', link: '/TBS-GLOBEK-x18723744.php' },
    { id: 26911085, name: 'SH1322', brandName: "L'Atelier Tropézien", category: 'shoes', image: 'https://photos6.spartoo.net/photos/269/26911085/26911085_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/269/26911085/26911085_150_B.jpg', price: 90.00, gender: 'women', link: '/L-Atelier-Tropezien-SH1322-x26911085.php' },
    { id: 29191725, name: '28210-001', brandName: 'Tamaris', category: 'shoes', image: 'https://photos6.spartoo.net/photos/291/29191725/29191725_350_B.jpg', imageMobile: 'https://photos6.spartoo.net/photos/291/29191725/29191725_150_B.jpg', price: 121.00, gender: 'women', link: '/Tamaris-28210-001-x29191725.php' },
    { id: 29035619, name: 'YSMINA', brandName: 'Betty London', category: 'clothes', image: 'https://photos6.spartoo.net/photos/290/29035619/29035619_350_B.jpg', price: 61.00, gender: 'women', link: '/Betty-London-YSMINA-x29035619.php' },
    { id: 28730438, name: 'LE VRAI 4.0 CLAUDE', brandName: 'K-Way', category: 'clothes', image: 'https://photos6.spartoo.net/photos/287/28730438/28730438_350_B.jpg', price: 212.00, gender: 'men', link: '/K-Way-LE-VRAI-4.0-CLAUDE-x28730438.php' },
    { id: 30896475, name: 'TShirtRN 3P Classic', brandName: 'BOSS', category: 'clothes', image: 'https://photos6.spartoo.net/photos/308/30896475/30896475_350_B.jpg', price: 68.00, gender: 'men', link: '/BOSS-TShirtRN-3P-Classic-x30896475.php' },
    { id: 24250910, name: 'SS ORIGINAL HM TEE', brandName: "Levi's", category: 'clothes', image: 'https://photos6.spartoo.net/photos/242/24250910/24250910_350_B.jpg', price: 38.00, gender: 'men', link: '/Levi-s-SS-ORIGINAL-HM-TEE-x24250910.php' },
    { id: 4700380, name: 'SYTRO', brandName: 'Teddy Smith', category: 'clothes', image: 'https://photos6.spartoo.net/photos/470/4700380/4700380_350_B.jpg', price: 61.00, gender: 'men', link: '/Teddy-Smith-SYTRO-x4700380.php' },
    { id: 28864899, name: 'ONLFRY', brandName: 'Only', category: 'clothes', image: 'https://photos6.spartoo.net/photos/288/28864899/28864899_350_B.jpg', price: 91.00, gender: 'women', link: '/Only-ONLFRY-x28864899.php' },
    { id: 30896369, name: 'JJELOGO TEE SS', brandName: 'Jack & Jones', category: 'clothes', image: 'https://photos6.spartoo.net/photos/308/30896369/30896369_350_B.jpg', price: 20.00, gender: 'men', link: '/Jack-ET-Jones-JJELOGO-TEE-SS-x30896369.php' },
    { id: 291879, name: 'SLIM FIT TWIN TIPPED', brandName: 'Fred Perry', category: 'clothes', image: 'https://photos6.spartoo.net/photos/291/291879/291879_350_B.jpg', price: 151.00, gender: 'men', link: '/Fred-Perry-SLIM-FIT-TWIN-TIPPED-x291879.php' },
    { id: 30725548, name: 'TEE X3', brandName: 'Tommy Hilfiger', category: 'clothes', image: 'https://photos6.spartoo.net/photos/307/30725548/30725548_350_B.jpg', price: 75.00, gender: 'men', link: '/Tommy-Hilfiger-TEE-X3-x30725548.php' },
    { id: 3399568, name: 'EFLOMU', brandName: 'BOTD', category: 'clothes', image: 'https://photos6.spartoo.net/photos/339/3399568/3399568_350_B.jpg', price: 20.00, gender: 'men', link: '/BOTD-EFLOMU-x3399568.php' },
    { id: 28731316, name: 'EVERYDAY SOLID VOLLEY 15', brandName: 'Quiksilver', category: 'clothes', image: 'https://photos6.spartoo.net/photos/287/28731316/28731316_350_B.jpg', price: 46.00, gender: 'men', link: '/Quiksilver-EVERYDAY-SOLID-VOLLEY-15-x28731316.php' },
    { id: 19052163, name: 'ONSPLY', brandName: 'Only & Sons', category: 'clothes', image: 'https://photos6.spartoo.net/photos/190/19052163/19052163_350_B.jpg', price: 53.00, gender: 'men', link: '/Only-ET-Sons-ONSPLY-x19052163.php' },
  ]

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: product,
      create: product,
    })
  }
  console.log(`  ✓ ${products.length} products seeded`)

  // ── Banners (5 from routes/home.js) ──
  const banners = [
    { image: '/images/home_sacs.webp', imageMobile: '/images/home_sacs_m.webp', title: 'Bags', subtitle: 'Hand bags, Messenger bags, Rucksacks...', buttonText: 'See all', buttonColor: '#ff6255', link: '/bags', sortOrder: 1 },
    { image: '/images/home_brand_940.webp', imageMobile: '/images/home_brand_940_m.webp', title: 'Dream in Green', subtitle: "some items that you can't resist", buttonText: 'Shop', buttonColor: '#00d29f', link: '/Dream-in-Green-b940.php', sortOrder: 2 },
    { image: '/images/home_brand_58890.webp', imageMobile: '/images/home_brand_58890_m.webp', title: 'EMINENCE', subtitle: "this season's must-have items", buttonText: 'Shop', buttonColor: '#224f51', link: '/Eminence-b58890.php', sortOrder: 3 },
    { image: null, imageMobile: null, title: 'Moony Mood', subtitle: 'The new collection has arrived!', buttonText: 'Shop', buttonColor: '#ff6255', link: '/Moony-Mood-b551.php', sortOrder: 4 },
    { image: null, imageMobile: null, title: 'Carlington', subtitle: 'to be completely on-trend', buttonText: 'Shop', buttonColor: '#17386e', link: '/Carlington-b472.php', sortOrder: 5 },
  ]

  for (const banner of banners) {
    await prisma.banner.create({ data: banner })
  }
  console.log(`  ✓ ${banners.length} banners seeded`)

  // ── Influencers (8 from routes/home.js) ──
  const influencers = [
    { image: '/images/home/influence/30726250.webp', username: 'alexandra.lauclair', brand: 'Moony Mood', link: '/Moony-Mood-EDEN-x30726250.php' },
    { image: '/images/home/influence/29991981.webp', username: 'laurine__br', brand: 'adidas', link: '/adidas-adizero-Evo-SL-W-x29991981.php' },
    { image: '/images/home/influence/6931825.webp', username: 'rodrigocnj', brand: 'Casual Attitude', link: '#', hasVideo: true },
    { image: '/images/home/influence/30931076.webp', username: 'urbanblueville', brand: 'Vivienne Westwood', link: '/Vivienne-Westwood-BELLE-HEART-FRAME-PURSE-x30931076.php' },
    { image: '/images/home/influence/31293292.webp', username: 'thuvnn', brand: 'Vagabond Shoemakers', link: '#', hasVideo: true },
    { image: '/images/home/influence/31020216.webp', username: 'alinaal.jpg', brand: '', link: '' },
    { image: '/images/home/influence/27372143.webp', username: 'its.finnii', brand: 'Havaianas', link: '#', hasVideo: true },
    { image: '/images/home/influence/31112301.webp', username: 'agulax', brand: '', link: '' },
  ]

  for (const inf of influencers) {
    await prisma.influencer.create({ data: inf })
  }
  console.log(`  ✓ ${influencers.length} influencers seeded`)

  // ── Trends (10 from routes/home.js) ──
  const trends = [
    { id: 33232, title: 'Sporty spirit', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33232.jpg' },
    { id: 33184, title: 'Summer fashion', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33184.jpg' },
    { id: 33136, title: 'Striped clothing', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33136.jpg' },
    { id: 33088, title: 'Boho style', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33088.jpg' },
    { id: 33040, title: 'Flower mania', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-33040.jpg' },
    { id: 32992, title: '90s minimalist', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32992.jpg' },
    { id: 32944, title: 'Polka dots', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32944.jpg' },
    { id: 32896, title: 'Sunny days', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32896.jpg' },
    { id: 32848, title: 'Urban touch', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32848.jpg' },
    { id: 32800, title: 'Graphics', image: 'https://imgext.spartoo.net/images//presse/tendances/main-1-32800.jpg' },
  ]

  for (const trend of trends) {
    await prisma.trend.upsert({
      where: { id: trend.id },
      update: trend,
      create: trend,
    })
  }
  console.log(`  ✓ ${trends.length} trends seeded`)

  // ── HomeBrands (brands + brands2 from routes/home.js) ──
  const brandsGroup1 = [
    { name: 'Patagonia', image: 'newsletter/marques/confidences/671.jpg', link: '/Patagonia-b671.php', groupName: 'brands', sortOrder: 1 },
    { name: 'Jack & Jones', image: 'newsletter/marques/confidences/1483.jpg', link: '/Jack-ET-Jones-b1483.php', groupName: 'brands', sortOrder: 2 },
    { name: 'Nat et Nin', image: 'newsletter/marques/confidences/579.jpg', link: '/Nat-et-Nin-b579.php', groupName: 'brands', sortOrder: 3 },
    { name: 'Polo Ralph Lauren', image: 'newsletter/marques/confidences/30499.jpg', link: '/Ralph-Lauren-st-11220-0.php', groupName: 'brands', sortOrder: 4 },
    { name: 'Lauren Ralph Lauren', image: 'newsletter/marques/confidences/30501.jpg', link: '/Ralph-Lauren-st-11220-0.php', groupName: 'brands', sortOrder: 5 },
    { name: 'Only', image: 'newsletter/marques/confidences/1500.jpg', link: '/Only-b1500.php', groupName: 'brands', sortOrder: 6 },
    { name: 'K-Way', image: 'newsletter/marques/confidences/2430.jpg', link: '/K-Way-b2430.php', groupName: 'brands', sortOrder: 7 },
    { name: 'Coach', image: 'newsletter/marques/confidences/59002.jpg', link: '/Coach-b59002.php', groupName: 'brands', sortOrder: 8 },
    { name: 'Guess', image: 'newsletter/marques/confidences/775.jpg', link: '/Guess-b775.php', groupName: 'brands', sortOrder: 9 },
    { name: "Levi's", image: 'newsletter/marques/confidences/95.jpg', link: '/Levi-s-b95.php', groupName: 'brands', sortOrder: 10 },
    { name: 'The North Face', image: 'newsletter/marques/confidences/627.jpg', link: '/The-North-Face-b627.php', groupName: 'brands', sortOrder: 11 },
    { name: 'LANCASTER', image: 'newsletter/marques/confidences/59834.jpg', link: '/LANCASTER-b59834.php', groupName: 'brands', sortOrder: 12 },
  ]

  const brandsGroup2 = [
    { name: 'Les Tropeziennes par M.Belarbi', image: 'newsletter/marques/confidences/118.jpg', link: '/Les-Tropeziennes-par-M.Belarbi-b118.php', groupName: 'brands2', sortOrder: 1 },
    { name: 'UGG', image: 'newsletter/marques/confidences/409.jpg', link: '/UGG-b409.php', groupName: 'brands2', sortOrder: 2 },
    { name: 'adidas', image: 'newsletter/marques/confidences/2.jpg', link: '/adidas.php', groupName: 'brands2', sortOrder: 3 },
    { name: 'Vans', image: 'newsletter/marques/confidences/52.jpg', link: '/Vans-b52.php', groupName: 'brands2', sortOrder: 4 },
    { name: 'Skechers', image: 'newsletter/marques/confidences/70.jpg', link: '/skechers.php', groupName: 'brands2', sortOrder: 5 },
    { name: 'Clarks', image: 'newsletter/marques/confidences/21.jpg', link: '/Clarks-b21.php', groupName: 'brands2', sortOrder: 6 },
    { name: 'Crocs', image: 'newsletter/marques/confidences/508.jpg', link: '/Crocs-b508.php', groupName: 'brands2', sortOrder: 7 },
    { name: 'Converse', image: 'newsletter/marques/confidences/5.jpg', link: '/Converse-b5.php', groupName: 'brands2', sortOrder: 8 },
    { name: 'Aigle', image: 'newsletter/marques/confidences/16.jpg', link: '/Aigle-b16.php', groupName: 'brands2', sortOrder: 9 },
    { name: 'Timberland', image: 'newsletter/marques/confidences/103.jpg', link: '/Timberland-b103.php', groupName: 'brands2', sortOrder: 10 },
    { name: 'New Balance', image: 'newsletter/marques/confidences/337.jpg', link: '/New-Balance-b337.php', groupName: 'brands2', sortOrder: 11 },
    { name: 'ALOHAS', image: 'newsletter/marques/confidences/88139.jpg', link: '/ALOHAS-b88139.php', groupName: 'brands2', sortOrder: 12 },
    { name: 'Dr. Martens', image: 'newsletter/marques/confidences/76.jpg', link: '/Dr.-Martens-b76.php', groupName: 'brands2', sortOrder: 13 },
    { name: 'Asics', image: 'newsletter/marques/confidences/63.jpg', link: '/Asics-b63.php', groupName: 'brands2', sortOrder: 14 },
    { name: 'Semerdjian', image: 'newsletter/marques/confidences/61485.jpg', link: '/Semerdjian-b61485.php', groupName: 'brands2', sortOrder: 15 },
    { name: 'BIRKENSTOCK', image: 'https://imgext.spartoo.net/images/mobile/home/carousel_brand_97.jpg', link: '/birkenstock.php', groupName: 'brands2', sortOrder: 16 },
  ]

  for (const brand of [...brandsGroup1, ...brandsGroup2]) {
    await prisma.homeBrand.create({ data: brand })
  }
  console.log(`  ✓ ${brandsGroup1.length + brandsGroup2.length} home brands seeded`)

  // ── Categories (hierarchical: Women/Men/Children → Shoes/Clothing) ──
  await prisma.category.deleteMany()
  const categoryTree = [
    { name: 'Women', slug: 'women', children: [
      { name: 'Shoes', slug: 'women-shoes' },
      { name: 'Clothing', slug: 'women-clothing' },
    ]},
    { name: 'Men', slug: 'men', children: [
      { name: 'Shoes', slug: 'men-shoes' },
      { name: 'Clothing', slug: 'men-clothing' },
    ]},
    { name: 'Children', slug: 'children', children: [
      { name: 'Shoes', slug: 'children-shoes' },
      { name: 'Clothing', slug: 'children-clothing' },
    ]},
  ]

  const categoryMap = {}

  for (const root of categoryTree) {
    const created = await prisma.category.create({
      data: { name: root.name, slug: root.slug },
    })
    categoryMap[root.slug] = created.id

    for (const child of root.children) {
      const createdChild = await prisma.category.create({
        data: { name: child.name, slug: child.slug, parentId: created.id },
      })
      categoryMap[child.slug] = createdChild.id
    }
  }
  console.log(`  ✓ ${Object.keys(categoryMap).length} categories seeded`)

  // ── Brands (10 required brands) ──
  await prisma.brand.deleteMany()
  const brands = [
    { id: 1, name: 'Nike', slug: 'nike', isFeatured: true },
    { id: 2, name: 'Adidas', slug: 'adidas', isFeatured: true },
    { id: 3, name: 'Puma', slug: 'puma', isFeatured: false },
    { id: 4, name: 'Zara', slug: 'zara', isFeatured: false },
    { id: 5, name: 'H&M', slug: 'hm', isFeatured: false },
    { id: 6, name: 'Gucci', slug: 'gucci', isFeatured: true },
    { id: 7, name: 'Louis Vuitton', slug: 'louis-vuitton', isFeatured: true },
    { id: 8, name: 'Converse', slug: 'converse', isFeatured: false },
    { id: 9, name: 'Vans', slug: 'vans', isFeatured: false },
    { id: 10, name: 'Birkenstock', slug: 'birkenstock', isFeatured: false },
  ]

  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { id: brand.id },
      update: brand,
      create: brand,
    })
  }
  console.log(`  ✓ ${brands.length} brands seeded`)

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
