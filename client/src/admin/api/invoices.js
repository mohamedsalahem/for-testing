import { apiGet, apiPost } from './client'

export const getInvoices = (params) => apiGet('/invoices', params)
export const getInvoice = (id) => apiGet(`/invoices/${id}`)
export const regenerateInvoice = (id) => apiPost(`/invoices/${id}/regenerate`)

export async function downloadInvoice(id) {
  const token = localStorage.getItem('admin_token')
  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
  const res = await fetch(`${BASE_URL}/admin/invoices/${id}/download`, {
    headers: { Authorization: `Bearer ${token}` },
  })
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
