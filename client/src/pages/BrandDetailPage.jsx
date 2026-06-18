import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getBrandBySlug } from '../api/brands'
import ProductCard from '../components/ProductCard'
import { apiGet } from '../api/client'

export default function BrandDetailPage() {
  const { slug } = useParams()
  const [brand, setBrand] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getBrandBySlug(slug),
      apiGet(`/products?brand=${slug}`),
    ]).then(([brandData, productData]) => {
      setBrand(brandData)
      setProducts(productData.products || productData)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [slug])

  if (loading) return <div className="loading">Loading brand...</div>
  if (!brand) return <div className="error">Brand not found</div>

  return (
    <div id="content">
      <div className="brandHero">
        {brand.heroImage && <img src={brand.heroImage} alt={brand.name} />}
        <h1>{brand.name}</h1>
        {brand.description && <p>{brand.description}</p>}
      </div>
      <div className="productsList">
        {products.length === 0 ? (
          <p>No products found for this brand.</p>
        ) : (
          products.map(p => <ProductCard key={p.id} product={p} />)
        )}
      </div>
    </div>
  )
}
