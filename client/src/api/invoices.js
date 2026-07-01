import { apiGet } from './client'

export async function getInvoice(id) {
  return apiGet('/invoices/' + id)
}

export async function getInvoiceByOrder(orderId) {
  return apiGet('/invoices/order/' + orderId)
}

export async function downloadInvoice(id) {
  const token = localStorage.getItem('token')
  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
  const url = `${BASE_URL}/invoices/${id}/download`
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) throw new Error('Download failed')
  const blob = await res.blob()
  const disposition = res.headers.get('Content-Disposition') || ''
  const match = disposition.match(/filename="?(.+?)"?$/)
  const filename = match ? match[1] : 'invoice.pdf'
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(link.href)
}
