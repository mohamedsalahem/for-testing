import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { searchProducts } from '../api/search'
import ProductGrid from '../components/ProductGrid'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import Pagination from '../components/Pagination'
import SortBar from '../components/SortBar'
import HorizontalFilters from '../components/HorizontalFilters'
import { SEOHead, SITE_URL } from '../components/SEOHead'

function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const sort = searchParams.get('sort') || 'pertinence'
  const page = parseInt(searchParams.get('page'), 10) || 1
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const brand = searchParams.get('brand') || ''
  const size = searchParams.get('size') || ''
  const color = searchParams.get('color') || ''

  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const abortRef = useRef(null)

  useEffect(() => {
    if (abortRef.current) {
      abortRef.current.abort()
    }
    if (!query) {
      setProducts([])
      setTotal(0)
      setTotalPages(1)
      setLoading(false)
      return
    }

    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)

    const params = {
      search: query,
      sort,
      page: String(page),
      limit: '24',
    }
    if (minPrice) params.minPrice = minPrice
    if (maxPrice) params.maxPrice = maxPrice
    if (brand) params.brand = brand
    if (size) params.size = size
    if (color) params.color = color

    searchProducts(params)
      .then(data => {
        if (!controller.signal.aborted) {
          setProducts(data.products || [])
          setTotal(data.pagination?.total || 0)
          setTotalPages(data.pagination?.totalPages || 1)
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message || 'Failed to load search results')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [query, sort, page, minPrice, maxPrice, brand, size, color])

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  const metaTitle = query ? `Search results for "${query}" | Family Spirit` : 'Search | Family Spirit'
  const metaDesc = query ? `Find the best products matching "${query}". Shop now at Family Spirit.` : 'Search for products, brands, and categories at Family Spirit.'

  if (!query) {
    return (
      <div id="parent">
        <SEOHead title="Search" description="Search our store for products, brands, and categories." noindex />
        <div id="contenu">
          <EmptyState title="Search" message="Enter a search term to find products." />
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div id="parent">
        <SEOHead title={metaTitle} description={metaDesc} noindex />
        <div id="contenu">
          <LoadingState>Searching for "{query}"...</LoadingState>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div id="parent">
        <SEOHead title={metaTitle} description={metaDesc} noindex />
        <div id="contenu">
          <ErrorState message={error} onRetry={() => window.location.reload()} />
        </div>
      </div>
    )
  }

  return (
    <div id="parent">
      <SEOHead title={metaTitle} description={metaDesc} canonical={SITE_URL + '/search?' + searchParams.toString()} noindex={products.length === 0} />
      <div id="contenu">
        <div id="contentTop">
          {total > 0 ? (
            <h1>Search results for "{query}" <span className="light">({total} product{total !== 1 ? 's' : ''})</span></h1>
          ) : (
            <h1>No results for "{query}"</h1>
          )}
        </div>

        {total > 0 && (
          <SortBar
            currentSort={sort}
            onSortChange={(val) => updateParam('sort', val)}
            totalProducts={total}
          />
        )}

        <HorizontalFilters
          minPrice={minPrice}
          maxPrice={maxPrice}
          brand={brand}
          size={size}
          color={color}
          onFilterChange={(key, value) => updateParam(key, value)}
        />

        {total > 0 ? (
          <>
            <ProductGrid products={products} />
            {totalPages > 1 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={(p) => updateParam('page', String(p))}
              />
            )}
          </>
        ) : (
          <EmptyState
            title="No products found"
            message={`We couldn't find any products matching "${query}". Try a different search term or browse our categories.`}
            actionLabel="Browse Women's Shoes"
            actionLink="/women/shoes"
          />
        )}
      </div>
    </div>
  )
}

export default SearchResultsPage
