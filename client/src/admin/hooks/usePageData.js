import { useState, useEffect, useCallback } from 'react'

export default function usePageData(fetchFn, initialParams = {}) {
  const [data, setData] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [params, setParams] = useState({ page: 1, limit: 20, ...initialParams })

  const load = useCallback(async (p = params) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchFn(p)
      if (res.products) {
        setData(res.products || [])
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.users) {
        setData(res.users)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.orders) {
        setData(res.orders)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.categories) {
        setData(res.categories)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.brands) {
        setData(res.brands)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.coupons) {
        setData(res.coupons)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.pages) {
        setData(res.pages)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.giftCards) {
        setData(res.giftCards)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.trends) {
        setData(res.trends)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.banners) {
        setData(res.banners)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.influencers) {
        setData(res.influencers)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.homeBrands) {
        setData(res.homeBrands)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.subscribers) {
        setData(res.subscribers)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.sponsors) {
        setData(res.sponsors)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.returns) {
        setData(res.returns)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.notifications) {
        setData(res.notifications)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.logs) {
        setData(res.logs)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else if (res.reviews) {
        setData(res.reviews)
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 })
      } else {
        setData(res.data || [])
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [fetchFn, params])

  useEffect(() => { load() }, [load])

  const updateParams = useCallback((newParams) => {
    setParams(prev => ({ ...prev, ...newParams }))
  }, [])

  const handlePageChange = useCallback((page) => {
    setParams(prev => ({ ...prev, page }))
  }, [])

  const refresh = useCallback(() => { load(params) }, [load, params])

  return { data, pagination, loading, error, params, updateParams, handlePageChange, refresh }
}
