import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getHomeCarousels, getHomeBrands } from '../api/home'
import { useCarousel } from '../hooks/useCarousel'
import LazyImage from '../components/LazyImage'
import ProductCard from '../components/ProductCard'
import LastViewedCarousel from '../components/LastViewedCarousel'
import { SEOHead } from '../components/SEOHead'
import { optimizeCloudinaryUrl } from '../utils/cloudinary'

function HomeSection({ title, children, id, className }) {
  const { carouselRef, scroll } = useCarousel()

  return (
    <div className={`home_op_bg${className ? ' ' + className : ''}`}>
      {title && <div className="home_title">{title}</div>}
      <div className="home_carousel">
        <div className="carousel" ref={carouselRef} id={id}>
          {children}
        </div>
        <i className="icon-flecheDroite suiv" onClick={() => scroll('next')}></i>
        <i className="icon-flecheGauche preced" onClick={() => scroll('prev')}></i>
      </div>
    </div>
  )
}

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

function TrendCard({ trend }) {
    return (
      <div>
        <Link to={`/trends/${trend.id}`}>
          <picture>
            <source media="(max-width:699px)" srcSet={trend.image} />
            <LazyImage src={trend.image} alt={trend.title} width="313" height="400" />
          </picture>
        </Link>
        <div className="home_tendance_text dark" onClick={() => { navigate(`/trends/${trend.id}`) }}>
          <div className="home_tendance_text_subtitle">{trend.title}</div>
          <div className="home_tendance_buttons">
            <div>
              <Link to={`/trends/${trend.id}`}>Shop <i className="icon-flecheDroite"></i></Link>
            </div>
          </div>
      </div>
    </div>
  )
  }

function BrandCard({ brand }) {
  return (
    <div className="marques">
      <a href={brand.link || `#`}>
        <LazyImage src={brand.image} alt={brand.name} width="640" height="310" />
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

  const { influencers, trends, products: carouselProducts, clothes: carouselClothes } = carousels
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

      {trends.length > 0 && <div className="home_focus tendance_home">
        <div className="home_title">Inspirations</div>
        <CarouselWrapper>
          {trends.map((trend) => (
            <TrendCard key={trend.id} trend={trend} />
          ))}
          <div style={{ justifyContent: 'center' }}>
            <div className="home_tendance_text dark" onClick={() => { navigate('/trends') }}>
              <div className="home_tendance_buttons">
                <div>
                  <Link to="/trends">See all trends <i className="icon-flecheDroite"></i></Link>
                </div>
              </div>
            </div>
          </div>
        </CarouselWrapper>
      </div>}

      <LastViewedCarousel />

      <HeroBanner banner={{
        image: '/images/home_sacs.webp',
        imageMobile: '/images/home_sacs_m.webp',
        title: 'Bags',
        subtitle: 'Hand bags, Messenger bags, Rucksacks...',
        buttonText: 'See all',
        buttonColor: '#ff6255',
        link: '/bags',
      }} />

      {carouselProducts.length > 0 && <HomeSection title="New Products - Shoes" id="carousel_8">
        {carouselProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </HomeSection>}

      <HeroBanner banner={{
        image: '/images/home_brand_940.webp',
        imageMobile: '/images/home_brand_940_m.webp',
        title: 'Dream in Green',
        subtitle: "some items that you can't resist",
        buttonText: 'Shop',
        buttonColor: '#00d29f',
        link: '/brands/dream-in-green',
      }} />

      {brands.length > 0 && <div className="home_op_bg_carousel_marques">
        <div className="home_title">Latest Brands</div>
        <CarouselWrapper>
          {brands.map((b, i) => (
            <BrandCard key={i} brand={b} />
          ))}
        </CarouselWrapper>
      </div>}

      <HeroBanner banner={{
        image: '/images/home_brand_58890.webp',
        imageMobile: '/images/home_brand_58890_m.webp',
        title: 'EMINENCE',
        subtitle: "this season's must-have items",
        buttonText: 'Shop',
        buttonColor: '#224f51',
        link: '/brands/eminence',
      }} />

      <HeroBanner banner={{
        image: null,
        imageMobile: null,
        title: 'Moony Mood',
        subtitle: 'The new collection has arrived!',
        buttonText: 'Shop',
        buttonColor: '#ff6255',
        link: '/brands/moony-mood',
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
        image: null,
        imageMobile: null,
        title: 'Carlington',
        subtitle: 'to be completely on-trend',
        buttonText: 'Shop',
        buttonColor: '#17386e',
        link: '/brands/carlington',
      }} />

      {carouselClothes.length > 0 && <HomeSection title="New Products - Clothes" className="9" id="carousel_9">
        {carouselClothes.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </HomeSection>}


    </div>
    </>
  )
}

export default HomePage
