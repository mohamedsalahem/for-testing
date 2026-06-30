import { apiGet, apiPost } from './client'

export async function getDenominations() {
  return apiGet('/giftcards/denominations')
}

export async function validateGiftCard(code) {
  return apiPost('/giftcards/validate', { code })
}