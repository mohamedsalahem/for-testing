import { useState, useEffect, useRef } from 'react'
import { getCategories } from '../api/categories'
import { getProducts } from '../api/products'

const SHOE_STYLES = [
  'Trainers', 'Sandals', 'Mules / Clogs', 'Flip-flops / Slides',
  'Loafers & Boat shoes', 'Ankle boots / Boots', 'Skate shoes',
  'Flat shoes', 'Roller shoes', 'Derby shoes & Brogue shoes',
  'Boots', 'Court shoes', 'Espadrilles', 'Slip ons',
  'Slippers', 'Sports shoes',
]

const BAG_STYLES = [
  'Messenger / Shoulder bags', 'Rucksacks', 'Shopper bags',
  'Briefcases', 'Computer bags', 'Pencil Cases',
  'Pouches / Clutches', 'Sports bags', 'Suitcase',
  'Travel bags', 'Vanity bags / Toiletry bags', 'Wallets / Purses',
]

const CLOTHING_STYLES = [
  'Jackets', 'T-shirts & Polo shirts', 'Joggers & Tracksuits',
  'Jumpers & Cardigans', 'Swimwear', 'Bodysuits',
  'Boxer shorts', 'Boxers', 'Coats',
  'Dress shirts', 'Fleece', 'Jeans',
  'Jumpsuits / Dungarees', 'Leggings', 'Pyjamas / Nightgowns',
  'Shorts', 'Socks and tights', 'Suits and Ties',
  'Trousers', 'Underpants / Brief',
]

const ACCESSORY_STYLES = [
  'Shoe accessories', 'Care',
]

const CATEGORY_SECTIONS = [
  { id: '1', title: 'Shoes', slug: 'shoes', predefined: SHOE_STYLES },
  { id: '200', title: 'Handbags', slug: 'bags', predefined: BAG_STYLES },
  { id: '300', title: 'Clothes', slug: 'clothes', predefined: CLOTHING_STYLES },
  { id: '600', title: 'Accessories', slug: 'accessories', predefined: ACCESSORY_STYLES },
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

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {})
    getProducts({ limit: 5, sort: 'newest' })
      .then((res) => setTopProducts(res.products || []))
      .catch(() => {})
  }, [])

  function getStylesForSection(sectionSlug) {
    return categories.filter((c) => {
      const name = c.name.toLowerCase()
      if (sectionSlug === 'shoes') return name.includes('shoe') || name.includes('boot') || name.includes('sneaker') || name.includes('trainer') || name.includes('sandal') || name.includes('loafer')
      if (sectionSlug === 'bags') return name.includes('bag') || name.includes('purse') || name.includes('wallet') || name.includes('clutch')
      if (sectionSlug === 'clothes') return !name.includes('shoe') && !name.includes('boot') && !name.includes('bag') && !name.includes('accessor') && !name.includes('purse') && !name.includes('wallet')
      if (sectionSlug === 'accessories') return name.includes('accessor') || name.includes('hat') || name.includes('belt') || name.includes('scarf')
      return false
    })
  }

  function handleCategoryClick(slug) {
    onFilterChange({ ...activeFilters, category: slug === activeFilters.category ? null : slug, style: undefined, page: 1 })
  }

  function handleStyleToggle(slug, sectionSlug) {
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
    if (!activeFilters.style || !section.predefined) return false
    const activeStyles = activeFilters.style.split(',')
    return section.predefined.some(name => {
      const slug = section.slug + '-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      return activeStyles.includes(slug)
    })
  }

  function isStyleActive(slug) {
    return activeFilters.style && activeFilters.style.split(',').includes(slug)
  }

  return (
    <>
      <style>{_ct_css}</style>
      <div id="style">
        {CATEGORY_SECTIONS.map((section) => {
          const items = section.predefined
            ? section.predefined.map((name, i) => ({ id: section.id + '_' + i, name, slug: section.slug + '-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') }))
            : getStylesForSection(section.slug)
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
                      onClick={() => handleStyleToggle(item.slug, section.slug)}
                    >
                      <div></div>
                      <span id={`style${item.id}_text`}>{item.name}</span>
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
            <a className="spirit" href={`/products/${product.slug || product.id}`}>
              <div className={`dis_top_5_number numberColor${i + 1}`}>{i + 1}</div>
              <img src={product.image || '/images/trans.gif'} alt={product.name} className="" />
              <b>{product.brandName}</b>{product.name}
            </a>
          </div>
        ))}
      </div>
      <br className="fin-div" />
    </>
  )
}

export default CategoryTree
