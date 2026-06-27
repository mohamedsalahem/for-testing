import { useState, useEffect, useRef } from 'react'
import { getProductFilters } from '../api/products'

const FILTER_BOXES = [
  {
    key: 'sp',
    label: 'Budget',
    options: [
      { id: 'spinf', value: 'inf', label: '< 70 $' },
      { id: 'spsup', value: 'sup', label: '> 70 $' },
    ],
  },
  {
    key: 'size_id',
    label: 'Size',
    options: [
      { label: 'Shoes', divider: true },
      ...[16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52].map((s) => ({
        id: 'size_id' + s, value: String(s), label: String(s)
      })),
      { label: 'Clothes', divider: true },
      { id: 'size_idXXS', value: 'XXS', label: 'XXS' },
      { id: 'size_idXS', value: 'XS', label: 'XS' },
      { id: 'size_idS', value: 'S', label: 'S' },
      { id: 'size_idM', value: 'M', label: 'M' },
      { id: 'size_idL', value: 'L', label: 'L' },
      { id: 'size_idXL', value: 'XL', label: 'XL' },
      { id: 'size_idXXL', value: 'XXL', label: 'XXL' },
      { id: 'size_id3XL', value: '3XL', label: '3XL' },
    ],
  },
  {
    key: 'gender',
    label: 'Gender',
    options: [
      { id: 'genderH', value: 'H', label: 'Men' },
      { id: 'genderF', value: 'F', label: 'Women' },
      { id: 'genderB', value: 'B', label: 'Boy' },
      { id: 'genderG', value: 'G', label: 'Girl' },
    ],
  },
  {
    key: 'type',
    label: 'Types',
    options: [
      { id: 'type1', value: '1', label: 'Shoes' },
      { id: 'type200', value: '200', label: 'Bags' },
      { id: 'type300', value: '300', label: 'Clothing' },
      { id: 'type400', value: '400', label: 'Watches & Jewellery' },
      { id: 'type600', value: '600', label: 'Accessorie' },
      { id: 'type611', value: '611', label: 'Underwear' },
      { id: 'type612', value: '612', label: 'Home' },
    ],
  },
  {
    key: 'marque',
    label: 'Brands',
    search: true,
    options: [],
  },
  {
    key: 'colors',
    label: 'Colour',
    options: [
      { id: 38, value: 'Black', label: 'Black' },
      { id: 8, value: 'Red', label: 'Red' },
      { id: 1, value: 'White', label: 'White' },
      { id: 19, value: 'Blue', label: 'Blue' },
      { id: 28, value: 'Brown', label: 'Brown' },
      { id: 35, value: 'Grey', label: 'Grey' },
      { id: 46, value: 'Silver', label: 'Silver' },
      { id: 41, value: 'Gold', label: 'Gold' },
      { id: 4, value: 'Yellow', label: 'Yellow' },
      { id: 13, value: 'Pink', label: 'Pink' },
      { id: 6887, value: 'Beige', label: 'Beige' },
      { id: 25, value: 'Green', label: 'Green' },
      { id: 7, value: 'Orange', label: 'Orange' },
      { id: 594, value: 'Multicolour', label: 'Multicolour' },
      { id: 6889, value: 'Marine', label: 'Marine' },
      { id: 15, value: 'Purple', label: 'Purple' },
      { id: 7136, value: 'Burgundy', label: 'Burgundy' },
      { id: 7124, value: 'Kaki', label: 'Kaki' },
    ],
  },
  {
    key: 'modele_id',
    label: 'Model',
    search: true,
    options: [],
  },
]

const SECONDARY_FILTER_BOXES = [
  { key: 'ma', label: 'Ethical fashion', options: [
    { id: 'ma5', value: '5', label: 'Certified products' },
    { id: 'ma1', value: '1', label: 'Vegan' },
    { id: 'ma3', value: '3', label: 'Eco-friendly products' },
    { id: 'ma2', value: '2', label: 'Upcycling' },
    { id: 'ma4', value: '4', label: 'Ethical products' },
  ]},
  { key: 'seller', label: 'Seller', options: [
    { id: 'sellerspartoo', value: 'spartoo', label: 'Store' },
  ]},
  { key: 'country', label: 'Country of manufacture', options: [
    { id: 'country250', value: 'Europe', label: 'Europe' },
    { id: 'country73', value: 'France', label: 'France' },
    { id: 'country105', value: 'Italia', label: 'Italia' },
    { id: 'country171', value: 'Portugal', label: 'Portugal' },
    { id: 'country195', value: 'Spain', label: 'Spain' },
  ]},
  { key: 'collection', label: 'Collection', options: [
    { id: 'collectionAH', value: 'Autumn/Winter', label: 'Autumn/Winter' },
    { id: 'collectionPE', value: 'Spring/Summer', label: 'Spring/Summer' },
  ]},
  { key: 'bc', label: 'Toe shape', options: [
    { id: 'bc245', value: 'Peep', label: 'Peep' },
    { id: 'bc243', value: 'Pointed', label: 'Pointed' },
    { id: 'bc244', value: 'Round', label: 'Round' },
    { id: 'bc242', value: 'Square', label: 'Square' },
  ]},
  { key: 'talon', label: 'Heel', options: [
    { id: 'talon1', value: 'Flat', label: 'Flat : 0 cm' },
    { id: 'talon2', value: 'Small', label: 'Small : 1 to 2cm' },
    { id: 'talon3', value: 'Medium', label: 'Medium : 3 to 5cm' },
    { id: 'talon4', value: 'High', label: 'High : 6 to 8cm' },
    { id: 'talon5', value: 'Extra High', label: 'Extra High : 9cm and up' },
  ]},
  { key: 'td', label: 'Trends', options: [
    { id: 'td256', value: 'Camouflage', label: 'Camouflage' },
    { id: 'td261', value: 'Chelsea', label: 'Chelsea' },
    { id: 'td268', value: 'Denim', label: 'Denim' },
    { id: 'td563', value: 'Exotic', label: 'Exotic' },
    { id: 'td255', value: 'Floral', label: 'Floral' },
    { id: 'td258', value: 'Fringes', label: 'Fringes' },
    { id: 'td259', value: 'Fur', label: 'Fur' },
    { id: 'td266', value: 'Glitter', label: 'Glitter' },
    { id: 'td267', value: 'Glossed', label: 'Glossed' },
    { id: 'td251', value: 'Leopard', label: 'Leopard' },
    { id: 'td265', value: 'Platforms', label: 'Platforms' },
    { id: 'td254', value: 'Polka dot', label: 'Polka dot' },
    { id: 'td257', value: 'Quilted', label: 'Quilted' },
    { id: 'td260', value: 'Salome', label: 'Salome' },
    { id: 'td476', value: 'Seaside', label: 'Seaside' },
    { id: 'td252', value: 'Snake', label: 'Snake' },
    { id: 'td262', value: 'Spartan', label: 'Spartan' },
    { id: 'td269', value: 'Stripes', label: 'Stripes' },
    { id: 'td250', value: 'Studs', label: 'Studs' },
    { id: 'td312', value: 'Velvet', label: 'Velvet' },
    { id: 'td253', value: 'Zebra', label: 'Zebra' },
  ]},
]

export default function HorizontalFilters({ activeFilters, onFilterChange }) {
  const [brands, setBrands] = useState([])
  const [brandSearch, setBrandSearch] = useState('')
  const [modelSearch, setModelSearch] = useState('')
  const [openDropdown, setOpenDropdown] = useState(null)
  const [showSecondary, setShowSecondary] = useState(false)
  const barRef = useRef(null)

  useEffect(() => {
    getProductFilters().then((f) => {
      if (f?.brands) setBrands(f.brands)
    }).catch(() => {})
  }, [])

  const filteredBrands = brands.filter((b) => {
    const q = brandSearch.toLowerCase()
    return !q || b.value.toLowerCase().includes(q)
  })

  function getActiveValue(key) {
    if (key === 'sp') return activeFilters.budget
    if (key === 'size_id') return activeFilters.size
    if (key === 'gender') return activeFilters.gender
    if (key === 'type') return activeFilters.category
    if (key === 'marque') return activeFilters.brand
    if (key === 'colors') return activeFilters.color
    if (key === 'modele_id') return activeFilters.model
    if (key === 'ma') return activeFilters.ethical
    if (key === 'seller') return activeFilters.seller
    if (key === 'country') return activeFilters.country
    if (key === 'collection') return activeFilters.collection
    if (key === 'bc') return activeFilters.toe_shape
    if (key === 'talon') return activeFilters.heel
    if (key === 'td') return activeFilters.trends
    return ''
  }

  function handleSelect(key, value) {
    setOpenDropdown(null)
    const update = {}
    if (key === 'sp') update.budget = activeFilters.budget === value ? '' : value
    else if (key === 'size_id') update.size = activeFilters.size === value ? '' : value
    else if (key === 'gender') {
      const map = { H: 'men', F: 'women', B: 'boy', G: 'girl' }
      update.gender = activeFilters.gender === map[value] ? '' : map[value]
    }
    else if (key === 'type') {
      const map = { '1': 'shoes', '200': 'bags', '300': 'clothes', '400': 'watches', '600': 'accessories', '611': 'underwear', '612': 'home' }
      update.category = activeFilters.category === map[value] ? '' : map[value]
    }
    else if (key === 'marque') update.brand = activeFilters.brand === value ? '' : value
    else if (key === 'colors') update.color = activeFilters.color?.toLowerCase() === value.toLowerCase() ? '' : value.toLowerCase()
    else if (key === 'modele_id') update.model = activeFilters.model === value ? '' : value
    else if (key === 'ma') update.ethical = activeFilters.ethical === value ? '' : value
    else if (key === 'seller') update.seller = activeFilters.seller === value ? '' : value
    else if (key === 'country') update.country = activeFilters.country === value ? '' : value
    else if (key === 'collection') update.collection = activeFilters.collection === value ? '' : value
    else if (key === 'bc') update.toe_shape = activeFilters.toe_shape === value ? '' : value
    else if (key === 'talon') update.heel = activeFilters.heel === value ? '' : value
    else if (key === 'td') update.trends = activeFilters.trends === value ? '' : value
    onFilterChange({ ...activeFilters, ...update, page: 1 })
  }

  function isSelected(key, value) {
    const av = getActiveValue(key)
    if (key === 'gender') {
      const map = { H: 'men', F: 'women', B: 'boy', G: 'girl' }
      return av === map[value]
    }
    if (key === 'type') {
      const map = { '1': 'shoes', '200': 'bags', '300': 'clothes', '400': 'watches', '600': 'accessories', '611': 'underwear', '612': 'home' }
      return av === map[value]
    }
    if (key === 'colors') return av?.toLowerCase() === value.toLowerCase()
    return av === value
  }

  function renderBox(filter, isSecondary) {
    const val = getActiveValue(filter.key)
    const hasVal = Boolean(val) && !(filter.key === 'gender' && val === 'women')
    return (
      <div
        key={filter.key}
        className={'hfilter-box' + (openDropdown === filter.key ? ' hfilter-open' : '')}
        data-active={hasVal ? 'true' : undefined}
        onClick={(e) => {
          e.stopPropagation()
          setOpenDropdown(openDropdown === filter.key ? null : filter.key)
          setBrandSearch('')
          setModelSearch('')
        }}
      >
        <span className="hfilter-label">{filter.label}</span>
        <i className="hfilter-plus">+</i>
        {openDropdown === filter.key && (
          <div className="hfilter-dropdown" onClick={(e) => e.stopPropagation()}>
            {filter.search && (
              <input
                type="text"
                className="advanced_menu_brand_search"
                placeholder={filter.key === 'marque' ? 'Search by brand' : 'Rechercher un modele'}
                value={filter.key === 'marque' ? brandSearch : modelSearch}
                onChange={(e) => {
                  if (filter.key === 'marque') setBrandSearch(e.target.value)
                  else setModelSearch(e.target.value)
                }}
                autoFocus
              />
            )}
            <div className="hfilter-options">
              {(filter.key === 'marque'
                ? filteredBrands
                : filter.options || []
              ).map((opt) => {
                if (opt.divider) {
                  return <div key={opt.label} className="hfilter-divider">{opt.label}</div>
                }
                const selected = isSelected(filter.key, opt.value)
                return (
                  <div
                    key={opt.id || opt.value}
                    className={'hfilter-option' + (selected ? ' hfilter-option-active' : '')}
                    onClick={() => handleSelect(filter.key, opt.value)}
                  >
                    <div className="hfilter-check"><div></div></div>
                    <span className="hfilter-opt-label">{opt.label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    )
  }

  useEffect(() => {
    if (!openDropdown) return
    function handleClick(e) {
      if (barRef.current && !barRef.current.contains(e.target)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [openDropdown])

  return (
    <div className="hfilter-bar" ref={barRef}>
      {FILTER_BOXES.map((fb) => renderBox(fb, false))}
      {showSecondary && SECONDARY_FILTER_BOXES.map((fb) => renderBox(fb, true))}
      <div
        className={'hfilter-box hfilter-more' + (showSecondary ? ' active' : '')}
        onClick={(e) => {
          e.stopPropagation()
          setShowSecondary(!showSecondary)
          setOpenDropdown(null)
        }}
      >
        <span className="hfilter-label">{showSecondary ? 'Less filters' : 'More filters'}</span>
        <i className="hfilter-plus">{showSecondary ? '−' : '+'}</i>
      </div>

      <style>{`
#advanced_menu {
  margin: -4px 0 0 !important;
  padding-top: 0 !important;
}
.hfilter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  align-items: flex-start;
}
.hfilter-box {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 12px 12px;
  border: 1px solid #c0c0c0;
  background: #fff;
  cursor: pointer;
  color: #363636;
  white-space: nowrap;
  user-select: none;
  border-radius: 2px;
}
.hfilter-box:hover,
.hfilter-box.hfilter-open {
  border-color: #c30040;
  color: #c30040;
}
.hfilter-box[data-active] {
  border-color: #c30040;
  color: #c30040;
}
.hfilter-label {
  vertical-align: middle;
}
#advanced_menu .hfilter-box,
#advanced_menu .hfilter-option,
#advanced_menu .hfilter-divider,
#advanced_menu .hfilter-search {
  font-size: 16px;
}
.hfilter-plus {
  font-size: 10px;
  color: #999;
  font-style: normal;
  line-height: 1;
}
.hfilter-more {
  border-style: dashed;
}
.hfilter-more.active {
  border-style: solid;
  border-color: #363636;
}
.hfilter-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 1000;
  background: #fff;
  border: 1px solid #c0c0c0;
  min-width: 180px;
  max-height: 300px;
  overflow-y: auto;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
  margin-top: 2px;
}
.hfilter-options {
  max-height: 250px;
  overflow-y: auto;
}
.hfilter-divider {
  font-weight: bold;
  padding: 4px 6px;
  color: #363636;
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}
.hfilter-option {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 6px;
  cursor: pointer;
  color: #363636;
  border-bottom: 1px solid #f0f0f0;
}
.hfilter-option:hover {
  background: #f0f0f0;
}
.hfilter-option-active {
  color: #c30040;
  font-weight: bold;
}
.hfilter-check div {
  width: 12px;
  height: 12px;
  border: 1px solid #707070;
  background: #fff;
  box-sizing: border-box;
}
.hfilter-option-active .hfilter-check div {
  border: none;
  background: #c30040;
  position: relative;
}
.hfilter-option-active .hfilter-check div::after {
  content: '✕';
  color: #fff;
  font-size: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
}
.hfilter-opt-label {
  vertical-align: middle;
}
`}</style>
    </div>
  )
}
