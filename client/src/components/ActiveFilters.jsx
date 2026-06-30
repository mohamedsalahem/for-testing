import { useState, useEffect } from 'react'
import { getProductFilters } from '../api/products'

function ActiveFilters({ filters, onRemove }) {
  const [styleLabels, setStyleLabels] = useState({})
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    getProductFilters().then(data => {
      if (data?.styleLabels) setStyleLabels(data.styleLabels)
      setLoaded(true)
    }).catch(() => setLoaded(true))
  }, [])

  const chips = []

  if (filters.gender) chips.push({ key: 'gender', label: filters.gender.charAt(0).toUpperCase() + filters.gender.slice(1) })
  if (filters.style) {
    filters.style.split(',').forEach(slug => {
      chips.push({ key: 'style_' + slug, label: styleLabels[slug] || slug })
    })
  } else if (filters.category) {
    chips.push({ key: 'category', label: filters.category.charAt(0).toUpperCase() + filters.category.slice(1) })
  }
  if (filters.brand) chips.push({ key: 'brand', label: filters.brand })
  if (filters.color) chips.push({ key: 'color', label: filters.color.charAt(0).toUpperCase() + filters.color.slice(1) })
  if (filters.size) chips.push({ key: 'size', label: `Size ${filters.size}` })
  if (filters.minPrice || filters.maxPrice) {
    chips.push({ key: 'price', label: `$${filters.minPrice || 0} - $${filters.maxPrice || '∞'}` })
  }

  return (
    <div id="advanced_fil_ariane" style={{ paddingTop: '14px', marginBottom: '40px' }}>
      {chips.length > 0 && (
        <div className="adv_nouvelle_recherche" id="adv_nouvelle_recherche" style={{ marginBottom: '10px' }} onClick={() => {
          Object.keys(filters).forEach((key) => {
            if (key !== 'page') onRemove(key)
          })
        }}>
          Clear criteria
        </div>
      )}
      {chips.map((chip) => (
        <div key={chip.key} className="adv_fil_ariane_elt">
          <span className="adv_fil_ariane_text">&nbsp;{chip.label}</span>
          <div className="adv_fil_ariane_image" onClick={() => onRemove(chip.key)}>
            <i className="icon-annuler"></i>
          </div>
        </div>
      ))}
      <br className="fin-div" />
    </div>
  )
}

export default ActiveFilters