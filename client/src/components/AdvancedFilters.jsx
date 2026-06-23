import { useState, useEffect } from 'react'
import { getProductFilters } from '../api/products'

const BUDGET_OPTIONS = [
  { id: 'spinf', filterId: 'inf', label: '\u003C 70 €' },
  { id: 'spsup', filterId: 'sup', label: '\u003E 70 €' },
]

const SHOE_SIZES = [
  '16', '17', '18', '19', '20', '21', '22',
  '23', '24', '25', '26', '28', '29',
  '30', '31', '32', '33', '34', '35',
  '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46',
  '47', '48', '49', '50', '51', '52',
]

const CLOTHING_SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL']

const EU_SIZES = ['34', '36', '38', '40', '42', '44', '46', '48', '50']

const US_SIZES = [
  'US 23', 'US 24', 'US 25', 'US 26', 'US 27', 'US 28', 'US 29', 'US 30',
  'US 31', 'US 32', 'US 33', 'US 34', 'US 36', 'US 42',
]

const T_SIZES = ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T8', 'T10']

const NUMERIC_SIZES = ['70', '75', '80', '85', '90', '95', '100', '105', '110']

const BRA_SIZES = [
  '80D', '85A', '85B', '85C', '90A', '90B', '90C', '90D', '90E',
  '95A', '95B', '95C', '95D', '95E',
  '100B', '100C', '100D', '100E',
  '105B', '105C', '105D', '105E', '105F',
  '110C',
]

const HOME_SIZES = ['25x45 cm', '30x50 cm', '30x80 cm', '32x50 cm', '38x50 cm', '40x40 cm', '40x60 cm', '40x65 cm', '45x45 cm']

const GENDER_OPTIONS = [
  { id: 'genderH', filterId: 'H', label: 'Men' },
  { id: 'genderF', filterId: 'F', label: 'Women' },
  { id: 'genderB', filterId: 'B', label: 'Boy' },
  { id: 'genderG', filterId: 'G', label: 'Girl' },
]

const TYPE_OPTIONS = [
  { id: 'type1', filterId: '1', label: 'Shoes' },
  { id: 'type200', filterId: '200', label: 'Bags' },
  { id: 'type300', filterId: '300', label: 'Clothing' },
  { id: 'type400', filterId: '400', label: 'Watches & Jewellery' },
  { id: 'type600', filterId: '600', label: 'Accessorie' },
  { id: 'type603', filterId: '603', label: 'Accessorie' },
  { id: 'type611', filterId: '611', label: 'Underwear' },
  { id: 'type612', filterId: '612', label: 'Home' },
]

const COLORS = [
  { id: 38, label: 'Black' },
  { id: 8, label: 'Red' },
  { id: 1, label: 'White' },
  { id: 19, label: 'Blue' },
  { id: 28, label: 'Brown' },
  { id: 35, label: 'Grey' },
  { id: 46, label: 'Silver' },
  { id: 41, label: 'Gold' },
  { id: 4, label: 'Yellow' },
  { id: 13, label: 'Pink' },
  { id: 6887, label: 'Beige' },
  { id: 25, label: 'Green' },
  { id: 7, label: 'Orange' },
  { id: 594, label: 'Multicolour' },
  { id: 6889, label: 'Marine' },
  { id: 15, label: 'Purple' },
  { id: 7136, label: 'Burgundy' },
  { id: 7124, label: 'Kaki' },
]

const SELLER_OPTIONS = [
  { id: 'sellerspartoo', filterId: 'spartoo', label: 'Spartoo' },
  { id: 'sellerpartenaires', filterId: 'partenaires', label: '' },
]

const COUNTRY_OPTIONS = [
  { id: 'country250', filterId: '250', label: 'Europe' },
  { id: 'country73', filterId: '73', label: 'France' },
  { id: 'country105', filterId: '105', label: 'Italia' },
  { id: 'country171', filterId: '171', label: 'Portugal' },
  { id: 'country195', filterId: '195', label: 'Spain' },
]

const COLLECTION_OPTIONS = [
  { id: 'collectionAH', filterId: 'AH', label: 'Autumn/Winter' },
  { id: 'collectionPE', filterId: 'PE', label: 'Spring/Summer' },
]

const TOE_SHAPE_OPTIONS = [
  { id: 'bc245', filterId: '245', label: 'Peep' },
  { id: 'bc243', filterId: '243', label: 'Pointed' },
  { id: 'bc244', filterId: '244', label: 'Round' },
  { id: 'bc242', filterId: '242', label: 'Square' },
]

const HEEL_OPTIONS = [
  { id: 'talon1', filterId: '1', label: 'Flat : 0 cm' },
  { id: 'talon2', filterId: '2', label: 'Small : 1 to 2cm' },
  { id: 'talon3', filterId: '3', label: 'Medium : 3 to 5cm' },
  { id: 'talon4', filterId: '4', label: 'High : 6 to 8cm' },
  { id: 'talon5', filterId: '5', label: 'Extra High : 9cm and up' },
]

const TRENDS_OPTIONS = [
  { id: 'td256', filterId: '256', label: 'Camouflage' },
  { id: 'td261', filterId: '261', label: 'Chelsea' },
  { id: 'td268', filterId: '268', label: 'Denim' },
  { id: 'td563', filterId: '563', label: 'Exotic' },
  { id: 'td255', filterId: '255', label: 'Floral' },
  { id: 'td258', filterId: '258', label: 'Fringes' },
  { id: 'td259', filterId: '259', label: 'Fur' },
  { id: 'td266', filterId: '266', label: 'Glitter' },
  { id: 'td267', filterId: '267', label: 'Glossed' },
  { id: 'td251', filterId: '251', label: 'Leopard' },
  { id: 'td265', filterId: '265', label: 'Platforms' },
  { id: 'td254', filterId: '254', label: 'Polka dot' },
  { id: 'td257', filterId: '257', label: 'Quilted' },
  { id: 'td260', filterId: '260', label: 'Salome' },
  { id: 'td476', filterId: '476', label: 'Seaside' },
  { id: 'td252', filterId: '252', label: 'Snake' },
  { id: 'td262', filterId: '262', label: 'Spartan' },
  { id: 'td269', filterId: '269', label: 'Stripes' },
  { id: 'td250', filterId: '250', label: 'Studs' },
  { id: 'td312', filterId: '312', label: 'Velvet' },
  { id: 'td253', filterId: '253', label: 'Zebra' },
]

const ETHICAL_OPTIONS = [
  { id: 'ma5', filterId: '5', label: 'Certified products' },
  { id: 'ma1', filterId: '1', label: 'Vegan' },
  { id: 'ma3', filterId: '3', label: 'Eco-friendly products' },
  { id: 'ma2', filterId: '2', label: 'Upcycling' },
  { id: 'ma4', filterId: '4', label: 'Ethical products' },
]

function AdvancedFilters({ activeFilters, onFilterChange }) {
  const [brands, setBrands] = useState([])
  const [brandSearch, setBrandSearch] = useState('')
  const [modelSearch, setModelSearch] = useState('')
  const [openFilter, setOpenFilter] = useState(null)
  const [moreOpen, setMoreOpen] = useState(false)

  useEffect(() => {
    getProductFilters().then((f) => {
      if (f?.brands) setBrands(f.brands)
    }).catch(() => {})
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
      const map = { '1': 'shoes', '200': 'bags', '300': 'clothing', '400': 'watches', '600': 'accessories', '603': 'accessories', '611': 'underwear', '612': 'home' }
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
      const map = { '1': 'shoes', '200': 'bags', '300': 'clothing', '600': 'accessories', '603': 'accessories', '611': 'underwear', '612': 'home' }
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
          {options.map((o) => renderDefaultItem(o.id, o.filterId, o.label, groupKey))}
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
          {options.map((o) => renderDefaultItem(o.id, o.filterId, o.label, groupKey))}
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

  return (
    <>
      <div className="filter_adv">Filter by</div>
      <script>{`var only_shoes_on_page = ""; var only_bags_on_page = ""; var only_clothes_on_page = ""; var only_home_on_page = ""; var only_underwear_on_page = "";`}</script>
      <script type="text/javascript">{`var all_filters = ""`}</script>

      {renderDefaultGroup('sp', 'Budget', BUDGET_OPTIONS, 'budget')}

      <div className="advancedFilters_container " style={filterContainerStyle('size_id')}>
        {renderAdvTitle('size_id', 'Size')}
        <div id="size_id_actifs"></div>
        <div className="srub scroll-pane-arrows" style={{ overflowX: 'hidden', overflowY: 'auto' }} id="size_id">
          <p style={{ margin: 0, fontWeight: 'bold', fontSize: '.9em' }}>Shoes</p>
          {SHOE_SIZES.map((s) => {
            const szId = 'size_id' + s
            const active = isActive('size', s)
            return (
              <div key={s} id={szId} className={'adv_filtre_default adv_filtre' + (active ? ' adv_filtre_actif' : '')} onClick={() => handleFilterClick('size', s)}>
                <div></div>
                <span id={szId + '_text'}>{s}</span>
              </div>
            )
          })}
          <p style={{ margin: 0, fontWeight: 'bold', fontSize: '.9em' }}>Clothes</p>
          {CLOTHING_SIZES.map((s) => {
            const szId = 'size_id' + s
            const active = isActive('size', s)
            return (
              <div key={s} id={szId} className={'adv_filtre_default adv_filtre' + (active ? ' adv_filtre_actif' : '')} onClick={() => handleFilterClick('size', s)}>
                <div></div>
                <span id={szId + '_text'}>{s}</span>
              </div>
            )
          })}
          <p style={{ margin: 0, fontWeight: 'bold', fontSize: '.9em' }}>Home &amp; Deco</p>
          {HOME_SIZES.map((s) => {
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
          {GENDER_OPTIONS.map((o) => renderDefaultItem(o.id, o.filterId, o.label, 'gender'))}
        </div>
      </div>

      {renderDefaultGroup('type', 'Types', TYPE_OPTIONS, 'type')}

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
          {COLORS.map((c) => {
            const active = isActive('color', c.label)
            return (
              <div key={c.id} className={active ? 'adv_filtre_actif' : ''} onClick={() => handleFilterClick('color', c.label)}>
                <div></div>
                <div className={'adv_colors adv_colors_' + c.id}>
                  <img src="/images/trans.gif" id={'colors' + c.id} width="20" height="20" alt={c.label} title={c.label} />
                </div>
                <span>{c.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      {renderSecondaryGroup('seller', 'Seller', SELLER_OPTIONS, 'seller')}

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

      <div className="advancedFilters_container secondary_filter" style={filterContainerStyle('country')}>
        {renderAdvTitle('country', 'Country of manufacture')}
        <div id="country_actifs"></div>
        <div className="srub" style={{ overflowX: 'hidden', overflowY: 'auto' }} id="country">
          {COUNTRY_OPTIONS.map((o) => renderDefaultItem(o.id, o.filterId, o.label, 'country'))}
        </div>
      </div>

      <div className="advancedFilters_container secondary_filter" style={filterContainerStyle('collection')}>
        {renderAdvTitle('collection', 'Collection')}
        <div id="collection_actifs"></div>
        <div className="srub" style={{ overflowX: 'hidden', overflowY: 'auto' }} id="collection">
          {COLLECTION_OPTIONS.map((o) => renderDefaultItem(o.id, o.filterId, o.label, 'collection'))}
        </div>
      </div>

      {renderHiddenGroup('stengel_composition', 'Materials')}
      {renderHiddenGroup('voering_composition', 'Lining')}
      {renderHiddenGroup('first_composition', 'Insole')}
      {renderHiddenGroup('zool_composition', 'Sole')}

      {renderSecondaryGroup('bc', 'Toe shape', TOE_SHAPE_OPTIONS, 'toe_shape')}
      {renderHiddenGroup('typeferm', 'Type of fastening')}

      {renderSecondaryGroup('talon', 'Heel', HEEL_OPTIONS, 'heel')}

      {renderHiddenGroup('tm', 'Calf circumference')}
      {renderHiddenGroup('tal', 'Heel shape')}

      {renderSecondaryGroup('td', 'Trends', TRENDS_OPTIONS, 'trends')}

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

      {renderSecondaryGroup('ma', 'Ethical fashion', ETHICAL_OPTIONS, 'ethical')}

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
