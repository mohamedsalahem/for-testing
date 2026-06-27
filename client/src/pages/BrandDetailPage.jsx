import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getBrandBySlug } from '../api/brands'
import ProductCard from '../components/ProductCard'
import LazyImage from '../components/LazyImage'
import { apiGet } from '../api/client'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead } from '../components/SEOHead'

export default function BrandDetailPage() {
  const { slug } = useParams()
  const [brand, setBrand] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    Promise.all([
      getBrandBySlug(slug),
      apiGet(`/products?brand=${slug}`),
    ]).then(([brandData, productData]) => {
      setBrand(brandData)
      setProducts(productData.products || productData)
      setLoading(false)
    }).catch(err => {
      setError(err.message)
      setLoading(false)
    })
  }, [slug])

  if (loading) return <LoadingState>Loading brand...</LoadingState>
  if (error) return <ErrorState message={error} />
  if (!brand) return <ErrorState message="Brand not found" />

  return (
    <>
    <SEOHead title={brand?.name || 'Brand'} description={brand?.description || 'Shop products from this brand'} image={brand?.heroImage} />
    <div id="content">
      <div className="brandHero">
        {brand.heroImage && <LazyImage src={brand.heroImage} alt={brand.name} width="1200" height="400" fetchPriority="high" />}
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
    </>
  )
}

