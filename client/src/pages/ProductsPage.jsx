import { useState, useEffect } from 'react'
import { getProducts } from '../api/products'
import ProductGrid from '../components/ProductGrid'
import { SEOHead } from '../components/SEOHead'

function ProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getProducts()
      .then((data) => {
        const items = Array.isArray(data) ? data : (data?.products || [])
        setProducts(items)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">Loading products...</div>
  if (error) return <div className="error">Failed to load products.</div>

  return (
    <div className="products-page">
      <SEOHead title="All Products" description="Browse all products. Shop shoes, bags, and clothing for the whole family." />
      <h1>All Products</h1>
      <ProductGrid products={products} />
    </div>
  )
}

export default ProductsPage
