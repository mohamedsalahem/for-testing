import { useNavigate } from 'react-router-dom'
import { getOrders } from '../api/orders'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import { formatCurrency, formatDate, statusColor, statusLabel } from '../utils/format'

export default function OrdersPage() {
  const navigate = useNavigate()
  const { data, pagination, loading, params, updateParams, handlePageChange } = usePageData(getOrders, { page: 1, limit: 20 })
  const columns = [
    { key: 'id', label: 'ID', render: r => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.id?.slice(0, 12)}</span> },
    { key: 'user', label: 'Customer', render: r => r.user ? `${r.user.firstName || ''} ${r.user.lastName || ''}`.trim() || r.user.email : 'Guest' },
    { key: 'total', label: 'Total', align: 'right', render: r => formatCurrency(r.total) },
    { key: 'status', label: 'Status', render: r => <span style={{ color: statusColor(r.status), fontWeight: 600 }}>{statusLabel(r.status)}</span> },
    { key: 'createdAt', label: 'Date', render: r => formatDate(r.createdAt) },
  ]
  return (
    <div>
      <h2 style={{ margin: '0 0 16px' }}>Orders ({pagination.total})</h2>
      <DataTable columns={columns} data={data} loading={loading} onRowClick={r => navigate(`/admin/orders/${r.id}`)} />
      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
    </div>
  )
}
