import { useState, useEffect } from 'react'
import { getProductFilters } from '../api/products'

function AdvancedFilters({ activeFilters, onFilterChange }) {
  const [filterData, setFilterData] = useState(null)
  const [brandSearch, setBrandSearch] = useState('')
  const [modelSearch, setModelSearch] = useState('')
  const [openFilter, setOpenFilter] = useState(null)
  const [moreOpen, setMoreOpen] = useState(false)

  useEffect(() => {
    getProductFilters().then(setFilterData).catch(() => {})
  }, [])

  useEffect(() => {
    if (!openFilter) return
    function handleClick(e) {
      if (!e.target.closest('#advanced_menu')) {
        setOpenFilter(null)
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [openFilter])

  const fd = filterData || {}
  const brands = fd.brands || []
  const budget = fd.budget || []
  const genderOptions = fd.genderOptions || []
  const typeOptions = fd.typeOptions || []
  const colors = fd.colors || []
  const trends = fd.trends || []

  function handleToggle(key, value) {
    onFilterChange({ ...activeFilters, [key]: activeFilters[key] === value ? '' : value, page: 1 })
  }

  function isActive(key, value) {
    if (key === 'budget') return activeFilters.budget === value
    if (key === 'size') return activeFilters.size === value
    if (key === 'gender') {
      const map = { H: 'men', F: 'women', B: 'boy', G: 'girl' }
      return activeFilters.gender === map[value]
    }
    if (key === 'type') {
      const map = { '1': 'shoes', '200': 'bags', '300': 'clothes', '400': 'watches', '600': 'accessories', '603': 'accessories', '611': 'underwear', '612': 'home' }
      return activeFilters.category === map[value]
    }
    if (key === 'color') return activeFilters.color && activeFilters.color.toLowerCase() === value.toLowerCase()
    return false
  }

  function handleFilterClick(key, value) {
    if (key === 'gender') {
      const map = { H: 'men', F: 'women', B: 'boy', G: 'girl' }
      handleToggle('gender', map[value])
      return
    }
    if (key === 'type') {
      const map = { '1': 'shoes', '200': 'bags', '300': 'clothes', '600': 'accessories', '603': 'accessories', '611': 'underwear', '612': 'home' }
      handleToggle('category', map[value] || value)
      return
    }
    if (key === 'size') { handleToggle('size', value); return }
    if (key === 'budget') { handleToggle('budget', value); return }
    if (key === 'color') { handleToggle('color', value.toLowerCase()); return }
    handleToggle(key, value)
  }

  function toggleFilter(name) {
    setOpenFilter((prev) => (prev === name ? null : name))
  }

  const filteredBrands = brands.filter((b) => {
    const q = brandSearch.toLowerCase()
    return !q || b.value.toLowerCase().includes(q)
  })

  function isOpen(name) {
    return openFilter === name
  }

  function filterContainerStyle(name, secondary) {
    if (isOpen(name)) {
      return { overflow: 'visible', zIndex: 500 }
    }
    return { overflow: 'hidden', zIndex: 200 }
  }

  function renderAdvTitle(name, label) {
    const open = isOpen(name)
    return (
      <div
        className={'adv_title_menu' + (open ? ' adv_title_menu_over' : '')}
        onClick={(e) => { e.stopPropagation(); toggleFilter(name) }}
      >
        {label}
      </div>
    )
  }

  function renderDefaultItem(id, filterId, label, groupKey) {
    const active = isActive(groupKey, filterId)
    return (
      <div
        key={id}
        id={id}
        className={'adv_filtre_default adv_filtre' + (active ? ' adv_filtre_actif' : '')}
        onClick={() => handleFilterClick(groupKey, filterId)}
      >
        <div></div>
        <span id={id + '_text'}>{label}</span>
      </div>
    )
  }

  function renderDefaultGroup(name, label, options, groupKey, extraAttrs) {
    return (
      <div className="advancedFilters_container " style={filterContainerStyle(name)} {...(extraAttrs || {})}>
        {renderAdvTitle(name, label)}
        <div id={name + '_actifs'}></div>
        <div className="srub" style={{ overflowX: 'hidden', overflowY: 'auto' }} id={name}>
          {options.map((o) => renderDefaultItem(o.id || o.value, o.filterId || o.value, o.label, groupKey))}
        </div>
      </div>
    )
  }

  function renderSecondaryGroup(name, label, options, groupKey) {
    const secStyle = moreOpen ? filterContainerStyle(name) : { display: 'none' }
    return (
      <div className={'advancedFilters_container secondary_filter'} style={secStyle}>
        {renderAdvTitle(name, label)}
        <div id={name + '_actifs'}></div>
        <div className="srub" style={{ overflowX: 'hidden', overflowY: 'auto' }} id={name}>
          {options.map((o) => renderDefaultItem(o.id || o.value, o.filterId || o.value, o.label || o.value, groupKey))}
        </div>
      </div>
    )
  }

  function renderHiddenGroup(name, label) {
    return (
      <div className="advancedFilters_container secondary_filter" style={{ overflow: 'hidden', zIndex: 200, display: 'none' }}>
        <div className="adv_title_menu" style={{ display: 'none' }}>{label}</div>
        <div id={name + '_actifs'}></div>
        <div className="srub" style={{ overflow: 'hidden auto', display: 'none' }} id={name}></div>
      </div>
    )
  }

  const shoeSizes = (fd.sizes && fd.sizes.shoes) || []
  const clothesSizes = (fd.sizes && fd.sizes.clothes) || []
  const homeSizes = (fd.sizes && fd.sizes.home) || []

  return (
    <>
      <div className="filter_adv">Filter by</div>

      {renderDefaultGroup('sp', 'Budget', budget, 'budget')}

      <div className="advancedFilters_container " style={filterContainerStyle('size_id')}>
        {renderAdvTitle('size_id', 'Size')}
        <div id="size_id_actifs"></div>
        <div className="srub scroll-pane-arrows" style={{ overflowX: 'hidden', overflowY: 'auto' }} id="size_id">
          {shoeSizes.length > 0 && <p style={{ margin: 0, fontWeight: 'bold', fontSize: '.9em' }}>Shoes</p>}
          {shoeSizes.map((s) => {
            const szId = 'size_id' + s
            const active = isActive('size', s)
            return (
              <div key={s} id={szId} className={'adv_filtre_default adv_filtre' + (active ? ' adv_filtre_actif' : '')} onClick={() => handleFilterClick('size', s)}>
                <div></div>
                <span id={szId + '_text'}>{s}</span>
              </div>
            )
          })}
          {clothesSizes.length > 0 && <p style={{ margin: 0, fontWeight: 'bold', fontSize: '.9em' }}>Clothes</p>}
          {clothesSizes.map((s) => {
            const szId = 'size_id' + s
            const active = isActive('size', s)
            return (
              <div key={s} id={szId} className={'adv_filtre_default adv_filtre' + (active ? ' adv_filtre_actif' : '')} onClick={() => handleFilterClick('size', s)}>
                <div></div>
                <span id={szId + '_text'}>{s}</span>
              </div>
            )
          })}
          {homeSizes.length > 0 && <p style={{ margin: 0, fontWeight: 'bold', fontSize: '.9em' }}>Home &amp; Deco</p>}
          {homeSizes.map((s) => {
            const szId = 'size_id' + s.replace(/\s/g, '')
            const active = isActive('size', s)
            return (
              <div key={s} id={szId} className={'adv_filtre_default adv_filtre' + (active ? ' adv_filtre_actif' : '')} onClick={() => handleFilterClick('size', s)}>
                <div></div>
                <span id={szId + '_text'}>{s}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="advancedFilters_container " data="active" style={filterContainerStyle('gender')}>
        {renderAdvTitle('gender', 'Gender')}
        <div id="gender_actifs"></div>
        <div className="srub" style={{ overflowX: 'hidden', overflowY: 'auto' }} id="gender">
          {genderOptions.map((o) => renderDefaultItem(o.value, o.value, o.label, 'gender'))}
        </div>
      </div>

      {renderDefaultGroup('type', 'Types', typeOptions, 'type')}

      <div className="advancedFilters_container " style={filterContainerStyle('marque')}>
        {renderAdvTitle('marque', 'Brands')}
        <div id="marque_actifs"></div>
        <input type="text" value={brandSearch} placeholder="Search by brand" className="advanced_menu_brand_search" id="advanced_menu_brand" onChange={(e) => setBrandSearch(e.target.value)} onClick={(e) => e.stopPropagation()} />
        <div className="srub scroll-pane-arrows" style={{ overflowX: 'hidden', overflowY: 'auto' }} id="marque">
          {filteredBrands.map((b) => {
            const active = activeFilters.brand === b.value
            return (
              <div key={b.value} id={'marque' + b.value} className={'adv_filtre_default adv_filtre' + (active ? ' adv_filtre_actif' : '')} onClick={() => handleToggle('brand', b.value)}>
                <div></div>
                <span id={'marque' + b.value + '_text'}>{b.value}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="advancedFilters_container" style={filterContainerStyle('colors')}>
        {renderAdvTitle('colors', 'Colour')}
        <div id="colors_actifs"></div>
        <div id="colors">
          {colors.map((c) => {
            const active = isActive('color', c.label)
            return (
              <div key={c.id || c.value} className={active ? 'adv_filtre_actif' : ''} onClick={() => handleFilterClick('color', c.label)}>
                <div></div>
                <div className={'adv_colors adv_colors_' + (c.id || '')}>
                  <img src="/images/trans.gif" id={'colors' + (c.id || c.value)} width="20" height="20" alt={c.label} title={c.label} />
                </div>
                <span>{c.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      {renderSecondaryGroup('seller', 'Seller', (fd.sellers || []), 'seller')}

      <div className="advancedFilters_container secondary_filter" style={filterContainerStyle('slider-range-srub')}>
        {renderAdvTitle('slider-range-srub', 'Price')}
        <li id="slider-range-srub_parent" style={{ listStyle: 'none' }}>
          <input type="text" id="amount" className="slider-range-srub_actifs" readOnly style={{ border: 0 }} />
          <div id="slider-price-srub" data-min="0" data-max="16" className="ui-slider ui-slider-horizontal ui-widget ui-widget-content ui-corner-all" aria-disabled="false">
            <div className="ui-slider-range ui-widget-header ui-corner-all" style={{ left: '0%', width: '100%' }}></div>
            <a className="ui-slider-handle ui-state-default ui-corner-all" href="#" style={{ left: '0%' }}></a>
            <a className="ui-slider-handle ui-state-default ui-corner-all" href="#" style={{ left: '100%' }}></a>
          </div>
          <div style={{ padding: '4px 8px', display: 'flex', gap: '4px', alignItems: 'center' }}>
            <input
              type="number"
              placeholder="Min $"
              value={activeFilters.minPrice ?? ''}
              onChange={e => onFilterChange({ ...activeFilters, minPrice: e.target.value === '' ? null : Number(e.target.value), page: 1 })}
              style={{ width: '55px', padding: '2px 4px', fontSize: '11px', border: '1px solid #ccc' }}
            />
            <span style={{ fontSize: '11px' }}>-</span>
            <input
              type="number"
              placeholder="Max $"
              value={activeFilters.maxPrice ?? ''}
              onChange={e => onFilterChange({ ...activeFilters, maxPrice: e.target.value === '' ? null : Number(e.target.value), page: 1 })}
              style={{ width: '55px', padding: '2px 4px', fontSize: '11px', border: '1px solid #ccc' }}
            />
          </div>
        </li>
      </div>

      {renderSecondaryGroup('country', 'Country of manufacture', (fd.countries || []), 'country')}
      {renderSecondaryGroup('collection', 'Collection', (fd.collections || []), 'collection')}
      {renderHiddenGroup('stengel_composition', 'Materials')}
      {renderHiddenGroup('voering_composition', 'Lining')}
      {renderHiddenGroup('first_composition', 'Insole')}
      {renderHiddenGroup('zool_composition', 'Sole')}
      {renderSecondaryGroup('bc', 'Toe shape', (fd.toeShapes || []), 'toe_shape')}
      {renderHiddenGroup('typeferm', 'Type of fastening')}
      {renderSecondaryGroup('talon', 'Heel', (fd.heels || []), 'heel')}
      {renderHiddenGroup('tm', 'Calf circumference')}
      {renderHiddenGroup('tal', 'Heel shape')}
      {renderSecondaryGroup('td', 'Trends', trends, 'trends')}
      {renderHiddenGroup('mot', 'Pattern')}
      {renderHiddenGroup('lt', 'Length')}
      {renderHiddenGroup('lm', 'Sleeve length')}
      {renderHiddenGroup('col', 'Collar')}
      {renderHiddenGroup('det', 'Detail')}
      {renderHiddenGroup('ct', 'Composition')}
      {renderHiddenGroup('cd', 'Lining')}
      {renderHiddenGroup('cg', 'Material')}

      <div className="advancedFilters_container " style={filterContainerStyle('modele_id')}>
        {renderAdvTitle('modele_id', 'Model')}
        <div id="modele_id_actifs"></div>
        <input type="text" value={modelSearch} placeholder="Rechercher un modele" className="advanced_menu_brand_search" onChange={(e) => setModelSearch(e.target.value)} onClick={(e) => e.stopPropagation()} />
        <div className="srub scroll-pane-arrows" style={{ overflowX: 'hidden', overflowY: 'auto' }} id="modele_id"></div>
      </div>

      {renderSecondaryGroup('ma', 'Ethical fashion', (fd.ethical || []), 'ethical')}

      <div
        className="more_filters"
        onClick={(e) => {
          setMoreOpen((prev) => !prev)
          const spans = e.currentTarget.querySelectorAll('span')
          if (spans.length >= 2) {
            e.currentTarget.insertBefore(spans[1], spans[0])
          }
        }}
      >
        <span>More filters <i className="icon-filtres"></i></span>
        <span>Less filters <i className="icon-filtres"></i></span>
      </div>
    </>
  )
}

export default AdvancedFilters