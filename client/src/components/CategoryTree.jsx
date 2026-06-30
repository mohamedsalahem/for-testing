import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../api/categories'
import { getProducts, getProductFilters } from '../api/products'

const CATEGORY_SECTIONS = [
  { id: '1', title: 'Shoes', slug: 'shoes', subcat: ['shoe', 'boot', 'sneaker', 'trainer', 'sandal', 'loafer'] },
  { id: '200', title: 'Handbags', slug: 'bags', subcat: ['bag', 'purse', 'wallet', 'clutch'] },
  { id: '300', title: 'Clothes', slug: 'clothes', subcat: ['cloth', 'shirt', 'pant', 'dress', 'jacket', 'coat', 'jean', 'trouser', 'sweater', 'jumper', 'short', 'sock'] },
  { id: '600', title: 'Accessories', slug: 'accessories', subcat: ['accessor', 'hat', 'belt', 'scarf'] },
]

const _ct_css = `
#gauche .adv_title_menu_categories {
  font-size: 16px;
  font-weight: bold;
  margin: 15px 0 5px;
  padding: 0;
  color: #363636;
}
#gauche .adv_filtre_default {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#gauche .adv_filtre_default span {
  font-size: 14px;
  vertical-align: -2px;
}
#gauche .srub .adv_filtre_default {
  margin-bottom: 8px;
}
`

function CategoryTree({ activeFilters, onFilterChange }) {
  const [categories, setCategories] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [styleSearch, setStyleSearch] = useState({})
  const [styleLabels, setStyleLabels] = useState({})

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {})
    getProducts({ limit: 5, sort: 'newest' })
      .then((res) => setTopProducts(res.products || []))
      .catch(() => {})
    getProductFilters().then(data => {
      if (data?.styleLabels) setStyleLabels(data.styleLabels)
    }).catch(() => {})
  }, [])

  function getStylesForSection(sectionSlug) {
    const keywords = CATEGORY_SECTIONS.find(s => s.slug === sectionSlug)?.subcat || []
    return categories.filter((c) => {
      const name = c.name.toLowerCase()
      return keywords.some(k => name.includes(k))
    }).map(c => ({
      id: c.id,
      name: c.name,
      slug: sectionSlug + '-' + c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    }))
  }

  function handleCategoryClick(slug) {
    onFilterChange({ ...activeFilters, category: slug === activeFilters.category ? null : slug, style: undefined, page: 1 })
  }

  function handleStyleToggle(slug) {
    const currentStyles = activeFilters.style ? activeFilters.style.split(',').filter(Boolean) : []
    const idx = currentStyles.indexOf(slug)
    const newStyles = idx >= 0 ? currentStyles.filter(s => s !== slug) : [...currentStyles, slug]
    onFilterChange({
      ...activeFilters,
      style: newStyles.length > 0 ? newStyles.join(',') : undefined,
      page: 1,
    })
  }

  function isSectionActive(section) {
    if (activeFilters.category === section.slug) return true
    if (!activeFilters.style) return false
    const activeStyles = activeFilters.style.split(',')
    return activeStyles.some(s => s.startsWith(section.slug + '-'))
  }

  function isStyleActive(slug) {
    return activeFilters.style && activeFilters.style.split(',').includes(slug)
  }

  return (
    <>
      <style>{_ct_css}</style>
      <div id="style">
        {CATEGORY_SECTIONS.map((section) => {
          const items = getStylesForSection(section.slug)
          return (
            <div key={section.id}>
              <div className={"adv_title_menu_categories" + (isSectionActive(section) ? ' adv_filtre_actif' : '')} style={{ cursor: 'pointer' }} onClick={() => handleCategoryClick(section.slug)}>{section.title}</div>
              <div id={`style_${section.id}_actifs`}></div>
              <input
                type="text"
                value={styleSearch[section.id] || ''}
                placeholder="Search by style"
                className="advanced_menu_brand_search"
                onChange={(e) => setStyleSearch((prev) => ({ ...prev, [section.id]: e.target.value }))}
              />
              <div className="srub scroll-pane-arrows" id={`style_${section.id}`}>
                {items
                  .filter((item) => {
                    const q = (styleSearch[section.id] || '').toLowerCase()
                    return !q || item.name.toLowerCase().includes(q)
                  })
                  .map((item) => (
                    <div
                      key={item.id}
                      id={`style${item.id}`}
                      className={
                        'adv_filtre_default adv_filtre adv_filtre_categorie' +
                        (isStyleActive(item.slug) ? ' adv_filtre_actif' : '')
                      }
                      onClick={() => handleStyleToggle(item.slug)}
                    >
                      <div></div>
                      <span id={`style${item.id}_text`}>{styleLabels[item.slug] || item.name}</span>
                    </div>
                  ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="adv_title_menu_categories" style={{ marginTop: '2em' }}>Top 5 sales</div>
      <div className="dis_top_5">
        {topProducts.slice(0, 5).map((product, i) => (
          <div key={product.id} className={`dis_top_5_img borderColor${i + 1}`}>
            <Link to={`/products/${product.slug || product.id}`} className="spirit">
              <div className={`dis_top_5_number numberColor${i + 1}`}>{i + 1}</div>
              <img src={product.image || '/images/trans.gif'} alt={product.name} className="" />
              <b>{product.brandName}</b>{product.name}
            </Link>
          </div>
        ))}
      </div>
      <br className="fin-div" />
    </>
  )
}

export default CategoryTree