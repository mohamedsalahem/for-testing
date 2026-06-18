const { PrismaClient } = require('@prisma/client')
const { PrismaMariaDb } = require('@prisma/adapter-mariadb')
require('dotenv').config()

const adapter = new PrismaMariaDb(process.env.DATABASE_URL, {})
const prisma = new PrismaClient({ adapter })

async function main() {
  const brands = await prisma.brand.findMany()
  console.log('Brands:', JSON.stringify(brands, null, 2))

  const categories = await prisma.category.findMany()
  console.log('Categories:', JSON.stringify(categories, null, 2))

  const products = await prisma.product.findMany({ take: 3 })
  console.log('Products:', JSON.stringify(products, null, 2))

  const productImages = await prisma.productImage.findMany({ take: 3 })
  console.log('ProductImages:', JSON.stringify(productImages, null, 2))
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect())
