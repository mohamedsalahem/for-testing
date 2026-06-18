import { useState } from 'react'

const SORT_OPTIONS = [
  { value: 'pertinence', label: 'Filter by relevance' },
  { value: 'ASC', label: 'Low to High' },
  { value: 'DESC', label: 'High to Low' },
  { value: 'NEW_PRODUCTS', label: 'New Arrivals' },
  { value: 'discount', label: 'Discounts %' },
]

const _sort_css = `
.btn_tri {
  height: 36px !important;
  font-size: 16px !important;
  line-height: 36px !important;
  padding: 0 10px !important;
}
.btn_tri i {
  margin-top: 10px !important;
}
.advViewClassement {
  font-size: 16px !important;
  line-height: 36px !important;
}
`

function SortBar({ currentSort, onSortChange, totalProducts }) {
  const [open, setOpen] = useState(false)

  const SORT_VALUE_MAP = {
    pertinence: '',
    ASC: 'price_asc',
    DESC: 'price_desc',
    NEW_PRODUCTS: 'newest',
    discount: '',
  }

  const currentLabel = SORT_OPTIONS.find((o) => o.value === currentSort)?.label || 'Filter by relevance'

  return (
    <>
    <style>{_sort_css}</style>
    <div className="advViewClassement">
      <div className="btn_tri" onClick={() => setOpen(!open)}>
        <span id="current_classement">{currentLabel}</span> <i className="icon-flecheBas" style={{ left: 130 }}></i>
      </div>
      <ul id="classement" className="classement_content" style={{ display: open ? 'block' : 'none' }}>
        {SORT_OPTIONS.map((opt) => (
          <li
            key={opt.value}
            onClick={() => {
              onSortChange(SORT_VALUE_MAP[opt.value] || opt.value)
              setOpen(false)
            }}
            value={opt.value}
          >
            {opt.label}
          </li>
        ))}
      </ul>
    </div>
    </>
  )
}

export default SortBar
