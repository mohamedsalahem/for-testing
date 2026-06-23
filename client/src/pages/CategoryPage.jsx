import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import useProductFilters from '../hooks/useProductFilters'
import ProductCard from '../components/ProductCard'
import CategoryTree from '../components/CategoryTree'
import AdvancedFilters from '../components/AdvancedFilters'
import HorizontalFilters from '../components/HorizontalFilters'
import SortBar from '../components/SortBar'
import Pagination from '../components/Pagination'
import ActiveFilters from '../components/ActiveFilters'

function CategoryPage() {
  const { gender: paramGender, subcategory } = useParams()
  const gender = paramGender || 'children'
  const { loading, error, activeFilters, setActiveFilters, handleFilterChange, handleFilterRemove, handlePageChange, products, pagination } =
    useProductFilters({ gender, category: subcategory || '' })

  useEffect(() => {
    setActiveFilters((prev) => ({
      ...prev,
      gender,
      category: subcategory || prev.category,
      page: 1,
    }))
  }, [gender, subcategory, setActiveFilters])

  if (loading) return <div className="loading">Loading products...</div>
  if (error) return <div className="error">Failed to load products.</div>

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
              <h1 className="seo_hn_tag">Spartoo {gender.charAt(0).toUpperCase() + gender.slice(1)}&nbsp;</h1>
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
        <div id="advanced_menu">
          <AdvancedFilters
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
            onPageChange={(page) => handlePageChange(page)}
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

export default CategoryPage
