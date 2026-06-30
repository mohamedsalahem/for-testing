import { useState, useEffect, useRef } from 'react'
import { getProductFilters } from '../api/products'

export default function HorizontalFilters({ activeFilters, onFilterChange }) {
  const [filterData, setFilterData] = useState(null)
  const [brandSearch, setBrandSearch] = useState('')
  const [modelSearch, setModelSearch] = useState('')
  const [openDropdown, setOpenDropdown] = useState(null)
  const [showSecondary, setShowSecondary] = useState(false)
  const barRef = useRef(null)

  useEffect(() => {
    getProductFilters().then(setFilterData).catch(() => {})
  }, [])

  const fd = filterData || {}
  const brands = fd.brands || []

  const filteredBrands = brands.filter((b) => {
    const q = brandSearch.toLowerCase()
    return !q || b.value.toLowerCase().includes(q)
  })

  const shoeSizes = (fd.sizes && fd.sizes.shoes) || []
  const clothesSizes = (fd.sizes && fd.sizes.clothes) || []

  const FILTER_BOXES = [
    {
      key: 'sp',
      label: 'Budget',
      options: (fd.budget || []).map(o => ({ id: o.id || o.value, value: o.value, label: o.label })),
    },
    {
      key: 'size_id',
      label: 'Size',
      options: [
        ...(shoeSizes.length > 0 ? [{ label: 'Shoes', divider: true }] : []),
        ...shoeSizes.map(s => ({ id: 'size_id' + s, value: String(s), label: String(s) })),
        ...(clothesSizes.length > 0 ? [{ label: 'Clothes', divider: true }] : []),
        ...clothesSizes.map(s => ({ id: 'size_id' + s, value: String(s), label: String(s) })),
      ],
    },
    {
      key: 'gender',
      label: 'Gender',
      options: (fd.genderOptions || []).map(o => ({ id: 'gender' + o.value, value: o.value, label: o.label })),
    },
    {
      key: 'type',
      label: 'Types',
      options: (fd.typeOptions || []).map(o => ({ id: 'type' + o.value, value: o.value, label: o.label })),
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
      options: (fd.colors || []).map(c => ({ id: c.id || c.value, value: c.value || c.label, label: c.label })),
    },
    {
      key: 'modele_id',
      label: 'Model',
      search: true,
      options: [],
    },
  ]

  const SECONDARY_FILTER_BOXES = [
    { key: 'ma', label: 'Ethical fashion', options: (fd.ethical || []).map(o => ({ id: o.value, value: o.value, label: o.label })) },
    { key: 'seller', label: 'Seller', options: (fd.sellers || []).map(o => ({ id: 'seller' + o.value, value: o.value, label: o.label })) },
    { key: 'country', label: 'Country of manufacture', options: (fd.countries || []).map(o => ({ id: 'country' + o.value, value: o.value, label: o.label })) },
    { key: 'collection', label: 'Collection', options: (fd.collections || []).map(o => ({ id: 'collection' + o.value, value: o.value, label: o.label })) },
    { key: 'bc', label: 'Toe shape', options: (fd.toeShapes || []).map(o => ({ id: 'bc' + o.value, value: o.value, label: o.label })) },
    { key: 'talon', label: 'Heel', options: (fd.heels || []).map(o => ({ id: 'talon' + o.value, value: o.value, label: o.label })) },
    { key: 'td', label: 'Trends', options: (fd.trends || []).map(o => ({ id: 'td' + o.value, value: o.value, label: o.label })) },
  ]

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