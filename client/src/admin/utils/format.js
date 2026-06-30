export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(amount || 0)
}

export function formatDate(dateStr) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function truncate(str, len = 50) {
  if (!str) return ''
  return str.length > len ? str.slice(0, len) + '...' : str
}

export function statusColor(status) {
  const map = {
    pending: '#f59e0b',
    confirmed: '#3b82f6',
    shipped: '#8b5cf6',
    delivered: '#10b981',
    cancelled: '#ef4444',
    approved: '#10b981',
    rejected: '#ef4444',
    completed: '#6366f1',
    visible: '#10b981',
    hidden: '#6b7280',
    active: '#10b981',
    inactive: '#ef4444',
    true: '#10b981',
    false: '#6b7280',
  }
  return map[String(status).toLowerCase()] || '#6b7280'
}

export function statusLabel(status) {
  if (!status) return '-'
  return status.charAt(0).toUpperCase() + status.slice(1)
}
