import { apiGet, apiPost, apiPut, apiDelete } from './client'

export const getDashboardStats = () => apiGet('/dashboard/stats')

export const getReviews = (params) => apiGet('/reviews', params)
export const deleteReview = (id) => apiDelete(`/reviews/${id}`)

export const getCoupons = (params) => apiGet('/coupons', params)
export const createCoupon = (data) => apiPost('/coupons', data)
export const updateCoupon = (id, data) => apiPut(`/coupons/${id}`, data)
export const deleteCoupon = (id) => apiDelete(`/coupons/${id}`)

export const getPages = (params) => apiGet('/pages', params)
export const createPage = (data) => apiPost('/pages', data)
export const updatePage = (id, data) => apiPut(`/pages/${id}`, data)
export const deletePage = (id) => apiDelete(`/pages/${id}`)

export const getGiftCards = (params) => apiGet('/gift-cards', params)
export const createGiftCard = (data) => apiPost('/gift-cards', data)
export const updateGiftCard = (id, data) => apiPut(`/gift-cards/${id}`, data)
export const deleteGiftCard = (id) => apiDelete(`/gift-cards/${id}`)

export const getTrends = (params) => apiGet('/trends', params)
export const createTrend = (data) => apiPost('/trends', data)
export const updateTrend = (id, data) => apiPut(`/trends/${id}`, data)
export const deleteTrend = (id) => apiDelete(`/trends/${id}`)

export const getBanners = (params) => apiGet('/banners', params)
export const createBanner = (data) => apiPost('/banners', data)
export const updateBanner = (id, data) => apiPut(`/banners/${id}`, data)
export const deleteBanner = (id) => apiDelete(`/banners/${id}`)

export const getInfluencers = (params) => apiGet('/influencers', params)
export const createInfluencer = (data) => apiPost('/influencers', data)
export const updateInfluencer = (id, data) => apiPut(`/influencers/${id}`, data)
export const deleteInfluencer = (id) => apiDelete(`/influencers/${id}`)

export const getHomeBrands = (params) => apiGet('/home-brands', params)
export const createHomeBrand = (data) => apiPost('/home-brands', data)
export const updateHomeBrand = (id, data) => apiPut(`/home-brands/${id}`, data)
export const deleteHomeBrand = (id) => apiDelete(`/home-brands/${id}`)

export const getNewsletters = (params) => apiGet('/newsletters', params)
export const deleteNewsletter = (id) => apiDelete(`/newsletters/${id}`)

export const getSponsors = (params) => apiGet('/sponsors', params)
export const deleteSponsor = (id) => apiDelete(`/sponsors/${id}`)

export const getReturns = (params) => apiGet('/returns', params)
export const updateReturnStatus = (id, status) => apiPut(`/returns/${id}/status`, { status })

export const getNotifications = (params) => apiGet('/notifications', params)
export const createNotification = (data) => apiPost('/notifications', data)
export const deleteNotification = (id) => apiDelete(`/notifications/${id}`)

export const getAuditLogs = (params) => apiGet('/audit-logs', params)

export const getNewArrivalBanners = () => apiGet('/new-arrival-banners')
export const updateNewArrivalBanner = (type, data) => apiPut(`/new-arrival-banners/${type}`, data)

export const uploadImage = (file) => {
  const token = localStorage.getItem('admin_token')
  const formData = new FormData()
  formData.append('image', file)
  return fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/admin/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  }).then(r => r.json())
}

export const uploadMultipleImages = (files) => {
  const token = localStorage.getItem('admin_token')
  const formData = new FormData()
  files.forEach(f => formData.append('images', f))
  return fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/admin/upload/multiple`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  }).then(r => r.json())
}

export const deleteUploadedImage = (publicId) => apiDelete(`/admin/upload/${publicId}`)
