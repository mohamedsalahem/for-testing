import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getHomeCarousels, getHomeBrands } from '../api/home'
import { useCarousel } from '../hooks/useCarousel'
import LazyImage from '../components/LazyImage'
import ProductCard from '../components/ProductCard'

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
        <LazyImage src={inf.image} alt="" width="450" height="600" style={{ height: 'auto' }} />
        <div style={{ fontSize: '1rem' }}>
          {inf.username && `@${inf.username} | `}
          {inf.brand && <b>{inf.brand}</b>}
        </div>
      </a>
    </div>
  )
}

function TrendCard({ trend }) {
  const navigate = useNavigate()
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
  if (!banner) return null
  return (
    <div className="home_bloc_large" style={{ color: '#fff' }}>
      <a href={banner.link}>
        <picture>
          {banner.imageMobile && (
            <source media="(max-width:699px)" srcSet={banner.imageMobile} type="image/webp" />
          )}
          {banner.image && <img src={banner.image} width="1920" height="600" alt={banner.title} onError={(e) => { e.target.style.display = 'none' }} />}
        </picture>
      </a>
      <div className="home_bloc_large_text" onClick={() => { window.location.href = banner.link }}>
        <div className="home_bloc_large_text_title">{banner.title}</div>
        {banner.subtitle && <div className="home_bloc_large_text_subtitle">{banner.subtitle}</div>}
        <div className="home_bloc_large_buttons">
          <div style={{ backgroundColor: banner.buttonColor || '#ff6255' }}>
            <a style={{ color: '#fff' }} href={banner.link}>{banner.buttonText || 'Shop'}</a>
          </div>
        </div>
      </div>
    </div>
  )
}

function HomePage() {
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
    <div id="homeContent">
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
            <div className="home_tendance_text dark" onClick={() => { window.location.href = '/trends' }}>
              <div className="home_tendance_buttons">
                <div>
                  <a href="/trends">See all trends <i className="icon-flecheDroite"></i></a>
                </div>
              </div>
            </div>
          </div>
        </CarouselWrapper>
      </div>}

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
        link: '/Dream-in-Green-b940.php',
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
        link: '/Eminence-b58890.php',
      }} />

      <HeroBanner banner={{
        image: null,
        imageMobile: null,
        title: 'Moony Mood',
        subtitle: 'The new collection has arrived!',
        buttonText: 'Shop',
        buttonColor: '#ff6255',
        link: '/Moony-Mood-b551.php',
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
        link: '/Carlington-b472.php',
      }} />

      {carouselClothes.length > 0 && <HomeSection title="New Products - Clothes" className="9" id="carousel_9">
        {carouselClothes.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </HomeSection>}

      <div className="home_bloc_large">
        <div className="home_bloc_medium" style={{ color: '#fff' }}>
          <a href="/house">
            <picture>
              <source media="(max-width:699px)" srcSet="/images/home/home_deco_m.webp" type="image/webp" />
              <LazyImage src="/images/home/home_deco.webp" width="960" height="400" alt="Home & Deco" />
            </picture>
          </a>
          <div className="home_bloc_medium_text" onClick={() => { window.location.href = '/house' }}>
            <div className="home_bloc_medium_text_title">Home & Deco</div>
            <div className="home_bloc_medium_buttons">
              <div style={{ backgroundColor: '#dcd0ad' }}>
                <a style={{ color: '#fff' }} href="/house">Discover the selection</a>
              </div>
            </div>
          </div>
        </div>
        <div className="home_bloc_medium" style={{ color: '#fff' }}>
          <a href="/beauty">
            <picture>
              <source media="(max-width:699px)" srcSet="/images/home/home_beaute_m.webp" type="image/webp" />
              <LazyImage src="/images/home/home_beaute.webp" width="960" height="400" alt="Beauty" />
            </picture>
          </a>
          <div className="home_bloc_medium_text" onClick={() => { window.location.href = '/beauty' }}>
            <div className="home_bloc_medium_text_title">Beauty</div>
            <div className="home_bloc_medium_buttons">
              <div style={{ backgroundColor: '#ea726f' }}>
                <a style={{ color: '#fff' }} href="/beauty">Discover the selection</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage
