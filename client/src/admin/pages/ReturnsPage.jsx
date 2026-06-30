import { useState } from 'react'
import { getReturns, updateReturnStatus } from '../api/management'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import { formatDate, statusColor, statusLabel } from '../utils/format'

const STATUSES = ['pending', 'approved', 'rejected', 'completed']

export default function ReturnsPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getReturns, { page: 1, limit: 20 })
  const [updating, setUpdating] = useState({})

  const handleStatusChange = async (id, status) => {
    setUpdating(prev => ({ ...prev, [id]: true }))
    try { await updateReturnStatus(id, status); refresh() } catch (e) { alert(e.message) } finally { setUpdating(prev => ({ ...prev, [id]: false })) }
  }

  const columns = [
    { key: 'id', label: 'ID', render: r => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.id?.slice(0, 10)}</span> },
    { key: 'user', label: 'User', render: r => r.User ? `${r.User.firstName || ''} ${r.User.lastName || ''}`.trim() || r.User.email : '-' },
    { key: 'reason', label: 'Reason', render: r => (r.reason || '').slice(0, 60) },
    { key: 'status', label: 'Status', render: r => (
      <select value={r.status} onChange={e => handleStatusChange(r.id, e.target.value)} disabled={updating[r.id]} style={{ padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: 4, fontSize: 12, color: statusColor(r.status), fontWeight: 600 }}>
        {STATUSES.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
      </select>
    )},
    { key: 'createdAt', label: 'Date', render: r => formatDate(r.createdAt) },
  ]

  return (
    <div>
      <h2 style={{ margin: '0 0 16px' }}>Return Requests ({pagination.total})</h2>
      <DataTable columns={columns} data={data} loading={loading} />
      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
    </div>
  )
}
