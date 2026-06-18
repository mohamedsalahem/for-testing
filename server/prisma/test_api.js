const app = require('../src/app')
console.log('Server module loaded successfully')
const http = require('http')

const server = http.createServer(app)
server.listen(3002, async () => {
  console.log('Test server on 3002')
  
  const res = await fetch('http://localhost:3002/api/products?gender=women&limit=3')
  const data = await res.json()
  console.log('Women products count:', data.pagination?.total)
  console.log('First product:', JSON.stringify(data.products?.[0], null, 2))
  
  const res2 = await fetch('http://localhost:3002/api/products?gender=men&limit=3')
  const data2 = await res2.json()
  console.log('Men products count:', data2.pagination?.total)
  
  server.close()
  process.exit(0)
})
