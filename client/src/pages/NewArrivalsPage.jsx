import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import useProductFilters from '../hooks/useProductFilters'
import ProductCard from '../components/ProductCard'
import CategoryTree from '../components/CategoryTree'
import HorizontalFilters from '../components/HorizontalFilters'
import SortBar from '../components/SortBar'
import Pagination from '../components/Pagination'
import ActiveFilters from '../components/ActiveFilters'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead } from '../components/SEOHead'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
const FALLBACK_BANNERS = [
  { type: 'shoes', image: '/images/new-shoes.jpg', imageWebp: '/images/new-shoes.webp' },
  { type: 'clothes', image: '/images/new-clothes.jpg', imageWebp: '/images/new-clothes.webp' },
  { type: 'bags', image: '/images/new-bags.jpg', imageWebp: '/images/new-bags.webp' },
]

function NewArrivalsPage() {
  const [navBanners, setNavBanners] = useState(FALLBACK_BANNERS)
  const { loading, error, activeFilters, handleFilterChange, handleFilterRemove, handlePageChange, products, pagination } =
    useProductFilters({ isNew: 'true' })

  useEffect(() => {
    fetch(`${API_BASE}/new-arrival-banners`)
      .then(r => r.json())
      .then(res => {
        if (res.banners?.length) setNavBanners(res.banners)
      })
      .catch(() => {})
  }, [])

  function resetFilters() {
    handleFilterChange({ isNew: 'true', category: '', brand: '', color: '', size: '', minPrice: null, maxPrice: null, sort: '' })
  }

  if (loading) return <LoadingState>Loading products...</LoadingState>
  if (error) return <ErrorState message="Failed to load products." />
  if (!loading && products.length === 0) {
    return (
      <div id="parent">
        <div id="contenu" style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="error">No products found matching your criteria.</div>
          <button className="btn btn-noir" onClick={resetFilters} style={{ marginTop: '1rem' }}>
            Reset filters
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <SEOHead title="New Arrivals - Latest Shoes, Bags & Clothing" description="Discover our latest arrivals in shoes, bags, and clothing for women and men." />
      <div id="parent">
      <div id="sban"><img src="/images/sban-201---20260507.jpg" alt="" /></div>

      <div style={{
        display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '3em', flexWrap: 'wrap',
        ...(navBanners[0]?.bgImage ? { backgroundImage: `url(${navBanners[0].bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center', padding: '2rem 1rem', borderRadius: 8 } : {}),
      }}>
        {navBanners.map((item) => (
          <div key={item.type} style={{ cursor: 'pointer', textAlign: 'center' }} onClick={() => handleFilterChange({ category: item.type, isNew: 'true' })}>
            <picture>
              <source srcSet={item.imageWebp || item.image.replace(/\.jpg$/, '.webp')} type="image/webp" />
              <img src={item.image} width="390" height="400" alt={item.type} style={{ display: 'block', borderRadius: 4 }} />
            </picture>
            <div className="home_marronier_types_text">
              <div className="home_marronier_types_title" style={{ textTransform: 'capitalize' }}>{item.type}</div>
              <div className="home_marronier_text_button">
                <div>
                  <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>Shop</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div id="contenu">
      <a id="anchor_rst" name="rst"></a>
      <div id="title_advanced_fil_ariane">
        <div className="title_advanced_fil_ariane_content">
          <div className="ariane_fl">
            <span>
              <h1 className="seo_hn_tag">New arrivals&nbsp;</h1>
              <span id="adv_nb_products_span">
                : <span id="adv_nb_products">{pagination.total}</span> articles
              </span>
            </span>
          </div>

          <div className="ariane_fl">
            <SortBar
              currentSort={activeFilters.sort}
              onSortChange={(sort) => handleFilterChange({ sort })}
              totalProducts={pagination.total}
            />
          </div>

          <div className="advanced_fil_ariane_conteneur">
            <ActiveFilters filters={activeFilters} onRemove={handleFilterRemove} />
          </div>
        </div>
      </div>

      <div id="gauche" style={{ overflow: 'hidden' }}>
        <div className="srub">
          <CategoryTree
            activeFilters={activeFilters}
            onFilterChange={handleFilterChange}
          />
        </div>
        <div id="brandHistory"><div></div>
        <div><br className="fin-div" />
        </div><br className="fin-div" />
        </div>
      </div>

      <div id="droite">
        <div id="advanced_menu">
        <HorizontalFilters
          activeFilters={activeFilters}
          onFilterChange={handleFilterChange}
        />
        </div>
        <a name="rst"></a><a name="chaussure"></a>
        <div className="dis_saut">&nbsp;</div>

        <div className="productsList">
          {products.map((product) => (
              <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div id="adv_pagination">
          <br className="fin-div" />
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(page) => handlePageChange(page)}
          />
        </div>

        <div id="rate_selected_products">
          <div id="titleList" style={{ textAlign: 'center' }}>
            <p>Your help is invaluable!</p>
            <p>Before moving on to another page, how do you rate the offer presented on this one?</p>
          </div>
          <div>
            <form id="rating_list" className="form" method="POST" encType="multipart/form-data">
              <div id="scoreList">
                <input name="score" id="score" type="hidden" value="" />
                <input name="id_log" id="id_log" type="hidden" value="" />
                <input name="universe_id" id="universe_id" type="hidden" value="899" />
                <input name="marque_id" id="marque_id" type="hidden" value="0" />
                <input name="style_id" id="style_id" type="hidden" value="" />
                <input name="sstyle_id" id="sstyle_id" type="hidden" value="" />
                <div id="listingScore_btnRadio" style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                  {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                    <div key={n} data-id={n} style={{ width: 20, textAlign: 'center', cursor: 'pointer' }}
                      onMouseMove={(e) => { const t = window.score_test; if (t) t(e, e.currentTarget); }}
                      onMouseUp={(e) => { const t = window.score_test; if (t) t(e, e.currentTarget); }}
                      onMouseLeave={(e) => { const t = window.score_test; if (t) t(e, e.currentTarget); }}
                    ><i className="icon-etoile"></i></div>
                  ))}
                </div>
                <div id="listingScore_chiffres" style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                  {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                    <span key={n} style={{ width: 20, textAlign: 'center' }}>{n}</span>
                  ))}
                </div>
              </div>
              <div id="commentList" style={{ display: 'none' }}>
                <label htmlFor="comment">Any other comments?</label>
                <textarea id="comment" name="comment" cols="40" rows="4"></textarea><br /><br />
                <button className="btn btn-noir" type="button" id="btn_send" onClick={() => { const t = window.send_comment; if (t) t(); }}>Send</button>
              </div>
              <div id="thanksList" style={{ display: 'none' }}>Thank you for your opinion!</div>
            </form>
          </div>
        </div>
      </div>
      <br className="fin-div" />
    </div>
    </div>{/* END #parent */}
    <br className="fin-div" />
    <div className="dis_comp_bg" style={{ textAlign: 'center' }}>
      <div className="prodcardOtherInfosTitle">Recently viewed items</div>
      <div className="home_carousel fewProducts 2">
        <div className="carousel" id="carousel_2">
        </div>
        <i className="icon-flecheDroite suiv"></i>
        <i className="icon-flecheGauche preced"></i>
      </div>
      <Link to="/wishlist" className="createdWishlist"><i className="icon-flecheDroite"></i> View the page you created</Link>
    </div>
    <div className="cust_bottom_link"><Link to="/new-arrivals"> <img src="/images/opeBottom_news.jpg" alt="New arrivals" /> </Link></div>
    <div id="footerInfos">
      <div className="show" id="new_custom"></div>
    </div>
    </>
  )
}

export default NewArrivalsPage
