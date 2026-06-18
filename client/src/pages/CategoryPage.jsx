import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getProducts } from '../api/products'
import ProductCard from '../components/ProductCard'
import CategoryTree from '../components/CategoryTree'
import AdvancedFilters from '../components/AdvancedFilters'
import SortBar from '../components/SortBar'
import Pagination from '../components/Pagination'
import ActiveFilters from '../components/ActiveFilters'

function CategoryPage() {
  const { gender, subcategory } = useParams()
  const [data, setData] = useState(null)
  const [activeFilters, setActiveFilters] = useState({ gender: '', category: '', brand: '', color: '', size: '', minPrice: null, maxPrice: null, page: 1, limit: 20, sort: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setActiveFilters((prev) => ({
      ...prev,
      gender: gender || '',
      category: subcategory === 'shoes' ? 'shoes' : subcategory === 'clothing' ? 'clothes' : '',
      page: 1,
    }))
  }, [gender, subcategory])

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
    setActiveFilters((prev) => ({ ...prev, [key]: key === 'minPrice' || key === 'maxPrice' ? null : '', page: 1 }))
  }

  if (loading) return <div className="loading">Loading products...</div>
  if (error) return <div className="error">Failed to load products.</div>

  const products = data?.products || []
  const pagination = data?.pagination || { total: 0, page: 1, totalPages: 1 }
  const categoryName = activeFilters.gender ? activeFilters.gender.charAt(0).toUpperCase() + activeFilters.gender.slice(1) : 'All'

  return (
    <div id="parent">
    <div id="contenu">
      <div id="title_advanced_fil_ariane">
        <div className="title_advanced_fil_ariane_content">
          <div className="ariane_fl">
            <span>
              <h1 className="seo_hn_tag">Spartoo {categoryName}&nbsp;</h1>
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

      <div id="gauche">
        <CategoryTree
          activeFilters={activeFilters}
          onFilterChange={setActiveFilters}
        />
      </div>

      <div className="droiteContainer">
        <AdvancedFilters
          activeFilters={activeFilters}
          onFilterChange={setActiveFilters}
        />

        <div id="droite">
          <div className="productsList">
            {products.map((product) => (
              <div key={product.id} name="global_products" className="dis_content_img display_product3">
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
        </div>
      </div>
    </div>
    </div>
  )
}

export default CategoryPage
