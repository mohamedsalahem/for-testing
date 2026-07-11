import { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getRecentlyViewed, getProductBySlug } from '../api/products'
import { useCarousel } from '../hooks/useCarousel'
import LazyImage from './LazyImage'

const STORAGE_KEY = 'recentlyViewed'

function LastViewedCarousel({ title = 'Last viewed items', categoryFilter }) {
  const { user } = useApp()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [failedIds, setFailedIds] = useState(new Set())
  const [enriched, setEnriched] = useState(false)
  const enriching = useRef(false)
  const { carouselRef, scroll } = useCarousel()

  const removeProduct = useCallback((id) => {
    setFailedIds(prev => new Set(prev).add(id))
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      localStorage.setItem(STORAGE_KEY, JSON.stringify(raw.filter(p => p.id !== id)))
    } catch {}
  }, [])

  useEffect(() => {
    if (user) {
      setLoading(true)
      getRecentlyViewed()
        .then((data) => { setProducts(Array.isArray(data) ? data : []); setEnriched(true) })
        .catch(() => setProducts([]))
        .finally(() => setLoading(false))
    } else {
      try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
        setProducts(raw)
        if (raw.some(p => !p.categoryId) && !enriching.current) {
          enriching.current = true
          ;(async () => {
            const stale = raw.filter(p => !p.categoryId && p.slug)
            const results = await Promise.allSettled(
              stale.map(p => getProductBySlug(p.slug))
            )
            const updated = [...raw]
            let changed = false
            for (let i = 0; i < stale.length; i++) {
              const data = results[i].status === 'fulfilled' ? results[i].value : null
              if (data && data.categoryId) {
                const idx = updated.findIndex(e => e.id === stale[i].id)
                if (idx !== -1) {
                  updated[idx] = { ...updated[idx], categoryId: data.categoryId, categorySlug: data.categorySlug }
                  changed = true
                }
              }
            }
            if (changed) {
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)) } catch {}
              setProducts(updated)
            }
            setEnriched(true)
          })()
        } else {
          setEnriched(true)
        }
      } catch {
        setProducts([])
        setEnriched(true)
      }
    }
  }, [user])

  function isShoeByCatId(id) {
    return id && (id.startsWith('cat-shoes') || id.startsWith('cat-sneakers') || id.startsWith('cat-boots') || id.startsWith('cat-sandals') || id.startsWith('cat-sport') || id.startsWith('cat-exclusives') || id.startsWith('cat-luxury'))
  }

  function showProduct(p) {
    if (!categoryFilter) return true
    if (!p.categoryId) return !enriched
    if (categoryFilter === 'shoes') return isShoeByCatId(p.categoryId)
    if (categoryFilter === 'clothes') return p.categoryId.startsWith('cat-clothes')
    return p.categoryId.startsWith('cat-' + categoryFilter)
  }

  const visible = products.filter(p => !failedIds.has(p.id) && showProduct(p))

  return (
    <div className="home_op_bg">
      <div className="home_title">{title}</div>
      <div className="home_carousel">
        <div className="carousel" ref={carouselRef}>
          {!loading && visible.map((p) => (
            <div key={p.id}>
              <Link to={'/products/' + (p.slug || p.id)}>
                <LazyImage
                  src={p.image}
                  alt={p.name}
                  onError={() => removeProduct(p.id)}
                />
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
        {visible.length > 0 && (
          <>
            <i className="icon-flecheDroite suiv" onClick={() => scroll('next')}></i>
            <i className="icon-flecheGauche preced" onClick={() => scroll('prev')}></i>
          </>
        )}
      </div>
    </div>
  )
}

export default LastViewedCarousel
