import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getRecentlyViewed } from '../api/products'
import { useCarousel } from '../hooks/useCarousel'
import LazyImage from './LazyImage'

function LastViewedCarousel({ title = 'Last viewed items' }) {
  const { user } = useApp()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const { carouselRef, scroll } = useCarousel()

  useEffect(() => {
    if (user) {
      setLoading(true)
      getRecentlyViewed()
        .then((data) => setProducts(Array.isArray(data) ? data : []))
        .catch(() => setProducts([]))
        .finally(() => setLoading(false))
    } else {
      try {
        const raw = JSON.parse(localStorage.getItem('recentlyViewed') || '[]')
        setProducts(raw)
      } catch {
        setProducts([])
      }
    }
  }, [user])

  if (loading) return null
  if (products.length === 0) return null

  return (
    <div className="home_op_bg">
      <div className="home_title">{title}</div>
      <div className="home_carousel">
        <div className="carousel" ref={carouselRef}>
          {products.map((p) => (
            <div key={p.id}>
              <Link to={'/products/' + (p.slug || p.id)}>
                <picture>
                  <LazyImage src={p.image} alt={p.name} />
                </picture>
              </Link>
              <Link to={'/products/' + (p.slug || p.id)} className="carousel_info brand">
                {p.brandName}
              </Link>
              <Link to={'/products/' + (p.slug || p.id)} className="carousel_info">
                {p.name}
              </Link>
              <Link to={'/products/' + (p.slug || p.id)} className="carousel_info prix">
                {p.originalPrice && <s>${Number(p.originalPrice).toFixed(2)}</s>}
                <span>${Number(p.price).toFixed(2)}</span>
              </Link>
            </div>
          ))}
        </div>
        <i className="icon-flecheDroite suiv" onClick={() => scroll('next')}></i>
        <i className="icon-flecheGauche preced" onClick={() => scroll('prev')}></i>
      </div>
    </div>
  )
}

export default LastViewedCarousel