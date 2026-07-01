import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { getSuggestions } from '../api/search'

const _searchCss = `
.searchSuggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  border: 1px solid #ddd;
  border-top: none;
  z-index: 1000;
  max-height: 400px;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
.searchSuggestionSection {
  padding: 4px 0;
}
.searchSuggestionTitle {
  padding: 6px 12px;
  font-size: 11px;
  font-weight: 700;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.searchSuggestionItem {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  text-decoration: none;
  color: #333;
  font-size: 13px;
  cursor: pointer;
}
.searchSuggestionItem:hover,
.searchSuggestionItemActive {
  background: #f5f5f5;
}
.searchSuggestionImage {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
}
.searchSuggestionInfo {
  flex: 1;
  min-width: 0;
}
.searchSuggestionName {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.searchSuggestionPrice {
  display: block;
  font-size: 12px;
  color: #666;
}
.searchSuggestionsLoading,
.searchSuggestionsEmpty {
  padding: 16px 12px;
  text-align: center;
  color: #999;
  font-size: 13px;
}
`

function SearchSuggestions({ query, onClose }) {
  const [suggestions, setSuggestions] = useState({ products: [], brands: [], categories: [] })
  const [activeIndex, setActiveIndex] = useState(-1)
  const [loading, setLoading] = useState(false)
  const listRef = useRef(null)
  const navigate = useNavigate()
  const abortRef = useRef(null)

  useEffect(() => {
    if (abortRef.current) {
      abortRef.current.abort()
    }
    if (!query || query.trim().length < 2) {
      setSuggestions({ products: [], brands: [], categories: [] })
      setLoading(false)
      return
    }

    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    getSuggestions(query)
      .then(data => {
        if (!controller.signal.aborted) {
          setSuggestions(data)
          setActiveIndex(-1)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSuggestions({ products: [], brands: [], categories: [] })
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [query])

  const items = [
    ...suggestions.products.map(p => ({ type: 'product', ...p })),
    ...suggestions.brands.map(b => ({ type: 'brand', ...b })),
    ...suggestions.categories.map(c => ({ type: 'category', ...c })),
  ]

  const handleKeyDown = useCallback((e) => {
    if (items.length === 0) return
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActiveIndex(prev => (prev < items.length - 1 ? prev + 1 : 0))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActiveIndex(prev => (prev > 0 ? prev - 1 : items.length - 1))
        break
      case 'Enter':
        e.preventDefault()
        if (activeIndex >= 0 && activeIndex < items.length) {
          navigateToItem(items[activeIndex])
        }
        break
      case 'Escape':
        e.preventDefault()
        onClose()
        break
    }
  }, [items, activeIndex, onClose, navigate])

  useEffect(() => {
    if (listRef.current && activeIndex >= 0) {
      const el = listRef.current.children[activeIndex]
      if (el) el.scrollIntoView({ block: 'nearest' })
    }
  }, [activeIndex])

  function navigateToItem(item) {
    onClose()
    if (item.type === 'product') {
      navigate('/products/' + item.slug)
    } else if (item.type === 'brand') {
      navigate('/brands/' + item.slug)
    } else if (item.type === 'category') {
      navigate('/' + item.slug)
    }
  }

  const hasResults = items.length > 0

  function renderSection(title, items, type) {
    if (items.length === 0) return null
    const startIndex = { product: 0, brand: suggestions.products.length, category: suggestions.products.length + suggestions.brands.length }

    return (
      <div className="searchSuggestionSection" role="group" aria-label={title}>
        <div className="searchSuggestionTitle">{title}</div>
        {items.map((item, i) => {
          const globalIndex = startIndex[type] + i
          return (
            <Link
              key={item.id}
              to={type === 'product' ? '/products/' + item.slug : type === 'brand' ? '/brands/' + item.slug : '/' + item.slug}
              className={'searchSuggestionItem' + (globalIndex === activeIndex ? ' searchSuggestionItemActive' : '')}
              role="option"
              aria-selected={globalIndex === activeIndex}
              onClick={onClose}
              onMouseEnter={() => setActiveIndex(globalIndex)}
            >
              {item.image && (
                <img
                  src={item.image}
                  alt=""
                  className="searchSuggestionImage"
                  loading="lazy"
                  width="40"
                  height="40"
                />
              )}
              <div className="searchSuggestionInfo">
                <span className="searchSuggestionName">{item.name}</span>
                {item.type === 'product' && <span className="searchSuggestionPrice">${item.price?.toFixed(2)}</span>}
              </div>
            </Link>
          )
        })}
      </div>
    )
  }

  if (!query || query.trim().length < 2) return null

  return (
    <>
    <style>{_searchCss}</style>
    <div
      className="searchSuggestions"
      role="listbox"
      aria-label="Search suggestions"
      onKeyDown={handleKeyDown}
      ref={listRef}
    >
      {loading && <div className="searchSuggestionsLoading">Searching...</div>}
      {!loading && !hasResults && query.trim().length >= 2 && (
        <div className="searchSuggestionsEmpty">No results found for "{query}"</div>
      )}
      {!loading && hasResults && (
        <>
          {renderSection('Products', suggestions.products, 'product')}
          {renderSection('Brands', suggestions.brands, 'brand')}
          {renderSection('Categories', suggestions.categories, 'category')}
        </>
      )}
    </div>
    </>
  )
}

export default SearchSuggestions
