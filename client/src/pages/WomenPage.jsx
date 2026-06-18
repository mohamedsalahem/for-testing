import { useState, useEffect } from 'react'
import { getProducts } from '../api/products'
import ProductCard from '../components/ProductCard'
import CategoryTree from '../components/CategoryTree'
import HorizontalFilters from '../components/HorizontalFilters'
import SortBar from '../components/SortBar'
import Pagination from '../components/Pagination'
import ActiveFilters from '../components/ActiveFilters'

function WomenPage() {
  const [data, setData] = useState(null)
  const [activeFilters, setActiveFilters] = useState({
    gender: 'women',
    category: '',
    brand: '',
    color: '',
    size: '',
    minPrice: null,
    maxPrice: null,
    page: 1,
    limit: 20,
    sort: '',
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    const params = {}
    Object.entries(activeFilters).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) params[k] = v
    })
    if (!params.page) params.page = 1
    if (!params.limit) params.limit = 20

    getProducts(params)
      .then((result) => setData(result))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [activeFilters])

  function handleFilterRemove(key) {
    setActiveFilters((prev) => ({
      ...prev,
      [key]: key === 'minPrice' || key === 'maxPrice' ? null : '',
      page: 1,
    }))
  }

  function handleFilterChange(updated) {
    setActiveFilters((prev) => ({ ...prev, ...updated, page: 1 }))
  }

  if (loading) return <div className="loading">Loading products...</div>
  if (error) return <div className="error">Failed to load products.</div>

  const products = data?.products || []
  const pagination = data?.pagination || { total: 0, page: 1, totalPages: 1 }

  return (
    <>
      <div id="parent">
      <div id="sban"><img src="/images/sban-201---20260507.jpg" alt="" /></div>

      <div id="contenu">
      <a id="anchor_rst" name="rst"></a>
      <div id="title_advanced_fil_ariane">
        <div className="title_advanced_fil_ariane_content">
          <div className="ariane_fl">
            <span>
              <h1 className="seo_hn_tag">Spartoo Women&nbsp;</h1>
              <span id="adv_nb_products_span">
                : <span id="adv_nb_products">{pagination.total}</span> articles
              </span>
            </span>
          </div>

          <div className="ariane_fl">
            <SortBar
              currentSort={activeFilters.sort}
              onSortChange={(sort) => setActiveFilters((prev) => ({ ...prev, sort, page: 1 }))}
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
        <a id="anchor_rst" name="rst"></a><a name="chaussure"></a>
        <div className="dis_saut">&nbsp;</div>

        <div className="productsList">
          {products.map((product) => (
            <div
              key={product.id}
              name="global_products"
              className="dis_content_img display_product3"
              id={`global_products${product.id}`}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div id="adv_pagination">
          <br className="fin-div" />
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(page) => setActiveFilters((prev) => ({ ...prev, page }))}
          />
        </div>

        <div id="rate_selected_products">
          <div id="titleList">
            <p>Your help is invaluable!</p>
            <p>Before moving on to another page, how do you rate the offer presented on this one?</p>
          </div>
          <div>
            <form id="rating_list" className="form" method="POST" encType="multipart/form-data">
              <div id="scoreList">
                <input name="score" id="score" type="hidden" value="" />
                <input name="id_log" id="id_log" type="hidden" value="" />
                <div id="listingScore_btnRadio">
                  {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                    <div key={n} data-id={n}><i className="icon-etoile"></i></div>
                  ))}
                </div>
                <div id="listingScore_chiffres">
                  {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </div>
              </div>
              <div id="commentList" style={{ display: 'none' }}>
                <label htmlFor="comment">Any other comments?</label>
                <textarea id="comment" name="comment" cols="40" rows="4"></textarea>
                <button className="btn btn-noir" type="button" id="btn_send">Send</button>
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
      <a href="/wishlist" className="createdWishlist"><i className="icon-flecheDroite"></i> View the page you created</a>
    </div>
    <div className="cust_bottom_link"><a href="/new-arrivals"> <img src="/images/opeBottom_news.jpg" alt="New arrivals" /> </a></div>
    <div id="footerInfos">
      <div className="show" id="new_custom"></div>
    </div>
    </>
  )
}

export default WomenPage
