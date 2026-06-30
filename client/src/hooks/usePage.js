import { useState, useEffect } from 'react'
import { getPageBySlug } from '../api/pages'

const pageCache = new Map()

export function usePage(slug) {
  const [page, setPage] = useState(pageCache.get(slug) || null)
  const [loading, setLoading] = useState(!pageCache.has(slug))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!slug) return
    if (pageCache.has(slug)) {
      setPage(pageCache.get(slug))
      setLoading(false)
      setError(null)
      return
    }
    setLoading(true)
    setError(null)
    getPageBySlug(slug)
      .then(data => {
        pageCache.set(slug, data)
        setPage(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message || 'Failed to load page')
        setLoading(false)
      })
  }, [slug])

  return { page, loading, error }
}
