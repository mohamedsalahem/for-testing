import { useNavigate } from 'react-router-dom'
import { getInvoices } from '../api/invoices'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import { formatCurrency, formatDate, statusColor, statusLabel } from '../utils/format'

export default function InvoicesPage() {
  const navigate = useNavigate()
  const { data, pagination, loading, handlePageChange } = usePageData(getInvoices, { page: 1, limit: 20 })
  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #', render: r => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.invoiceNumber}</span> },
    { key: 'order', label: 'Order', render: r => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.Order?.id?.slice(0, 12)}</span> },
    { key: 'customer', label: 'Customer', render: r => r.Order?.User ? `${r.Order.User.firstName || ''} ${r.Order.User.lastName || ''}`.trim() || r.Order.User.email : 'N/A' },
    { key: 'total', label: 'Total', align: 'right', render: r => formatCurrency(r.total) },
    { key: 'status', label: 'Status', render: r => <span style={{ color: statusColor(r.status), fontWeight: 600 }}>{statusLabel(r.status)}</span> },
    { key: 'createdAt', label: 'Date', render: r => formatDate(r.createdAt) },
  ]
  return (
    <div>
      <h2 style={{ margin: '0 0 16px' }}>Invoices ({pagination.total})</h2>
      <DataTable columns={columns} data={data} loading={loading} onRowClick={r => navigate(`/admin/invoices/${r.id}`)} />
      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
    </div>
  )
}
