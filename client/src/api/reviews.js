import { apiGet, apiPost, apiPut, apiDelete } from './client'

export async function getProductReviews(productId) {
  return apiGet('/products/' + productId + '/reviews')
}

export async function submitReview(productId, { rating, comment }) {
  return apiPost('/products/' + productId + '/reviews', { rating, comment })
}

export async function updateReview(productId, { rating, comment }) {
  return apiPut('/products/' + productId + '/reviews', { rating, comment })
}

export async function deleteReview(productId) {
  return apiDelete('/products/' + productId + '/reviews')
}
