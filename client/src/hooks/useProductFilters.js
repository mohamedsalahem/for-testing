import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts } from '../api/products'

const FILTER_KEYS = [
  'sort', 'category', 'style', 'brand', 'color', 'size',
  'minPrice', 'maxPrice', 'page', 'isNew', 'createdAfter',
  'budget', 'collection', 'seller', 'trends', 'ethical',
]

function readUrlParams(searchParams) {
  const params = {}
  FILTER_KEYS.forEach((key) => {
    const val = searchParams.get(key)
    if (val !== null) {
      params[key] =
        key === 'minPrice' || key === 'maxPrice' || key === 'page'
          ? Number(val)
          : val
    }
  })
  return params
}

function serializeFilters(filters) {
  const params = {}
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined && k !== 'limit') {
      params[k] = String(v)
    }
  })
  return params
}

function buildApiParams(filters) {
  const params = {}
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) params[k] = v
  })
  if (!params.page) params.page = 1
  if (!params.limit) params.limit = 20
  return params
}

export default function useProductFilters(defaults = {}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [activeFilters, setActiveFilters] = useState(() => {
    const initial = {
      page: 1,
      limit: 20,
      sort: '',
      category: '',
      brand: '',
      color: '',
      size: '',
      minPrice: null,
      maxPrice: null,
      ...defaults,
    }
    const urlParams = readUrlParams(searchParams)
    Object.entries(urlParams).forEach(([key, val]) => {
      initial[key] = val
    })
    return initial
  })

  // Sync URL searchParams → activeFilters (catches same-pathname navigation)
  useEffect(() => {
    const urlParams = readUrlParams(searchParams)
    setActiveFilters((prev) => {
      let changed = false
      let filterChanged = false
      const next = { ...prev }
      for (const key of FILTER_KEYS) {
        if (key === 'page') continue
        const urlVal = key in urlParams ? urlParams[key] : undefined
        const prevVal = prev[key]
        if (urlVal !== undefined) {
          if (String(prevVal ?? '') !== String(urlVal ?? '')) {
            next[key] = urlVal
            changed = true
            filterChanged = true
          }
        } else if (prevVal !== '' && prevVal !== null) {
          const defaultVal = key === 'minPrice' || key === 'maxPrice' ? null : ''
          next[key] = defaultVal
          changed = true
          filterChanged = true
        }
      }
      if ('page' in urlParams) {
        const urlPage = Number(urlParams.page)
        if (prev.page !== urlPage) {
          next.page = urlPage
          changed = true
        }
      } else if (filterChanged) {
        next.page = 1
        changed = true
      }
      return changed ? next : prev
    })
  }, [searchParams])

  useEffect(() => {
    setLoading(true)
    setError(null)
    getProducts(buildApiParams(activeFilters))
      .then((result) => setData(result))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [activeFilters])

  useEffect(() => {
    setSearchParams(serializeFilters(activeFilters), { replace: true })
  }, [activeFilters, setSearchParams])

  function handleFilterRemove(key) {
    if (key.startsWith('style_')) {
      const slug = key.slice(6)
      setActiveFilters((prev) => {
        const current = prev.style ? prev.style.split(',').filter(Boolean) : []
        const next = current.filter(s => s !== slug)
        return { ...prev, style: next.length > 0 ? next.join(',') : undefined, page: 1 }
      })
    } else {
      setActiveFilters((prev) => ({
        ...prev,
        [key]: key === 'minPrice' || key === 'maxPrice' ? null : '',
        page: 1,
      }))
    }
  }

  function handleFilterChange(updated) {
    setActiveFilters((prev) => ({ ...prev, ...updated, page: 1 }))
  }

  function handlePageChange(page) {
    setActiveFilters((prev) => ({ ...prev, page }))
  }

  const products = data?.products || []
  const pagination = data?.pagination || { total: 0, page: 1, totalPages: 1 }

  return {
    data,
    loading,
    error,
    activeFilters,
    setActiveFilters,
    handleFilterChange,
    handleFilterRemove,
    handlePageChange,
    products,
    pagination,
  }
}
