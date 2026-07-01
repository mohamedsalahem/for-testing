import { apiPost } from './client'

export async function validateCoupon(code) {
  return apiPost('/coupons/validate', { code })
}
