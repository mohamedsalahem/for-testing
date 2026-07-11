import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getHomeCarousels, getHomeBrands } from '../api/home'
import { useCarousel } from '../hooks/useCarousel'
import LazyImage from '../components/LazyImage'

import LastViewedCarousel from '../components/LastViewedCarousel'
import { SEOHead } from '../components/SEOHead'
import { optimizeCloudinaryUrl } from '../utils/cloudinary'

function CarouselWrapper({ children }) {
  const { carouselRef, scroll } = useCarousel()

  return (
    <div className="home_carousel">
      <div className="carousel" ref={carouselRef}>
        {children}
      </div>
      <i className="icon-flecheDroite suiv" onClick={() => scroll('next')}></i>
      <i className="icon-flecheGauche preced" onClick={() => scroll('prev')}></i>
    </div>
  )
}

function InfluencerCard({ inf }) {
  return (
    <div>
      <a href={inf.link || '#'}>
        <LazyImage src={inf.image} alt={inf.brand ? `${inf.brand} fashion look` : inf.username ? `${inf.username} fashion look` : 'Fashion influencer look'} width="450" height="600" style={{ height: 'auto' }} />
        <div style={{ fontSize: '1rem' }}>
          {inf.username && `@${inf.username} | `}
          {inf.brand && <b>{inf.brand}</b>}
        </div>
      </a>
    </div>
  )
}

function TrendsCarousel({ trends }) {
  const { carouselRef, scroll } = useCarousel()
  const n = useNavigate()
  return (
    <div className="home_carousel categories">
      <div className="home_title">Inspirations</div>
      <div className="carousel" id="carousel_tendance" ref={carouselRef}>
        {trends.map((trend) => (
          <TrendCard key={trend.id} trend={trend} />
        ))}
        <div style={{ justifyContent: 'center' }}>
          <div className="home_tendance_text dark" onClick={() => { n('/trends') }}>
            <div className="home_tendance_buttons">
              <div>
                <Link to="/trends">See all trends <i className="icon-flecheDroite"></i></Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <i className="icon-flecheDroite suiv" onClick={() => scroll('next')}></i>
      <i className="icon-flecheGauche preced" onClick={() => scroll('prev')}></i>
    </div>
  )
}

function TrendCard({ trend }) {
  const n = useNavigate()
  const buttonText = {
    'Boho style': "I've been won over",
    '90s minimalist': 'See models',
  }[trend.title] || 'Shop'
  return (
    <div>
      <a href={`/trends/${trend.id}`} onClick={(e) => { e.preventDefault(); n(`/trends/${trend.id}`) }}>
        <LazyImage src={trend.image} alt={trend.title} width="313" height="400" />
      </a>
      <div className="home_tendance_text dark" onClick={() => { n(`/trends/${trend.id}`) }}>
        <div className="home_tendance_text_subtitle">{trend.title}</div>
        <div className="home_tendance_buttons">
          <div>
            <a href={`/trends/${trend.id}`} onClick={(e) => { e.preventDefault(); n(`/trends/${trend.id}`) }}>{buttonText} <i className="icon-flecheDroite"></i></a>
          </div>
        </div>
      </div>
    </div>
  )
}

function BrandCard({ brand }) {
  const imgSrc = brand.image || brand.logoUrl || brand.heroImage || null
  return (
    <div className="marques">
      <a href={brand.link || `#`}>
        {imgSrc ? (
          <LazyImage src={imgSrc} alt={brand.name} width="640" height="310" />
        ) : (
          <div style={{ width: '640px', height: '310px', backgroundColor: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', color: '#666' }}>{brand.name}</div>
        )}
        <div>{brand.name}</div>
      </a>
    </div>
  )
}

function HeroBanner({ banner }) {
  const navigate = useNavigate()
  if (!banner) return null
  return (
    <div className="home_bloc_large" style={{ color: '#fff' }}>
      <Link to={banner.link}>
        <picture>
          {banner.imageMobile && (
            <source media="(max-width:699px)" srcSet={banner.imageMobile} type="image/webp" />
          )}
          {banner.image && <img src={optimizeCloudinaryUrl(banner.image)} width="1920" height="600" alt={banner.title} fetchPriority="high" onError={(e) => { e.target.style.display = 'none' }} />}
        </picture>
      </Link>
      <div className="home_bloc_large_text" onClick={() => { navigate(banner.link) }}>
        <div className="home_bloc_large_text_title">{banner.title}</div>
        {banner.subtitle && <div className="home_bloc_large_text_subtitle">{banner.subtitle}</div>}
        <div className="home_bloc_large_buttons">
          <div style={{ backgroundColor: banner.buttonColor || '#ff6255' }}>
            <Link style={{ color: '#fff' }} to={banner.link}>{banner.buttonText || 'Shop'}</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function HomePage() {
  const navigate = useNavigate()
  const [carousels, setCarousels] = useState(null)
  const [brandsData, setBrandsData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      getHomeCarousels(),
      getHomeBrands(),
    ])
      .then(([carouselResult, brandsResult]) => {
        setCarousels(carouselResult)
        setBrandsData(brandsResult)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">Loading...</div>
  if (error) return <div className="error">Failed to load content. Please try again.</div>
  if (!carousels) return null

  const { influencers, trends } = carousels
  const { brands, brands2 } = brandsData || { brands: [], brands2: [] }

  return (
    <>
    <SEOHead title="Home" description="Discover the latest in shoes, bags, and clothing for women, men, and children. Free delivery on orders over $50." />
    <div id="homeContent">
      <h1 className="seo_hn_tag" style={{ position: 'absolute', left: '-9999px' }}>Family Spirit - Shoes, Bags & Clothing</h1>
      {influencers.length > 0 && <div className="home_focus tendance_home">
        <div className="home_title">Fashion as seen by</div>
        <CarouselWrapper>
          {influencers.map((inf) => (
            <InfluencerCard key={inf.id} inf={inf} />
          ))}
        </CarouselWrapper>
      </div>}

      {trends.length > 0 && <TrendsCarousel trends={trends} />}

      <HeroBanner banner={{
        image: '/images/home_sacs.webp',
        imageMobile: '/images/home_sacs_m.webp',
        title: 'Bags',
        subtitle: 'Hand bags, Messenger bags, Rucksacks...',
        buttonText: 'See all',
        buttonColor: '#ff6255',
        link: '/bags',
      }} />

      <LastViewedCarousel title="Last viewed items - Shoes" categoryFilter="shoes" />

      {brands.length > 0 && <div className="home_op_bg_carousel_marques">
        <div className="home_title">Latest Brands</div>
        <CarouselWrapper>
          {brands.map((b, i) => (
            <BrandCard key={i} brand={b} />
          ))}
        </CarouselWrapper>
      </div>}

      <div className="home_title">Our Recommendations</div>
      <HeroBanner banner={{
        image: '/images/home_brand_985.webp',
        imageMobile: '/images/home_brand_985_m.webp',
        title: 'Casual Attitude',
        subtitle: 'The new collection has arrived!',
        buttonText: 'See models',
        buttonColor: '#17386e',
        link: '/brands/casual-attitude',
      }} />

      {brands2.length > 0 && <div className="home_op_bg_carousel_marques">
        <div className="home_title">Latest Brands</div>
        <CarouselWrapper>
          {brands2.map((b, i) => (
            <BrandCard key={i} brand={b} />
          ))}
        </CarouselWrapper>
      </div>}

      <HeroBanner banner={{
        image: '/images/home_brand_551.webp',
        imageMobile: '/images/home_brand_551_m.webp',
        title: 'Moony Mood',
        subtitle: "Don't miss out on these new items",
        buttonText: "I've been won over",
        buttonColor: '#ff6255',
        link: '/brands/moony-mood',
      }} />

      <LastViewedCarousel title="Last viewed items - Clothes" categoryFilter="clothes" />

      <div className="home_types" style={{ maxWidth: '1200px', margin: '2em auto' }}>
        <div className="home_type">
          <Link to="/house">
            <picture>
              <source media="(max-width:699px)" srcSet="/images/home_deco_m.webp" />
              <LazyImage src="/images/home_deco.webp" alt="Home & Deco" width="960" height="400" />
            </picture>
          </Link>
          <div className="home_type-text" style={{ backgroundColor: '#fff' }}>
            <div className="home_type-text-title">Home & Deco</div>
            <div className="home_op_text_buttons">
              <div>
                <Link to="/house">Discover the selection <i className="icon-flecheDroite"></i></Link>
              </div>
            </div>
          </div>
        </div>
        <div className="home_type">
          <Link to="/beauty">
            <picture>
              <source media="(max-width:699px)" srcSet="/images/home_beaute_m.webp" />
              <LazyImage src="/images/home_beaute.webp" alt="Beauty" width="960" height="400" />
            </picture>
          </Link>
          <div className="home_type-text" style={{ backgroundColor: '#fff' }}>
            <div className="home_type-text-title">Beauty</div>
            <div className="home_op_text_buttons">
              <div>
                <Link to="/beauty">Discover the selection <i className="icon-flecheDroite"></i></Link>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
    </>
  )
}

export default HomePage
