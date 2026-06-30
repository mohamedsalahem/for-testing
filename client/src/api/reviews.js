import { apiGet, apiPost } from './client'

export async function getProductReviews(productId) {
  return apiGet('/products/' + productId + '/reviews')
}

export async function submitReview(productId, { rating, comment }) {
  return apiPost('/products/' + productId + '/reviews', { rating, comment })
}
