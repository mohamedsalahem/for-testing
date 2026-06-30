import { getAuditLogs } from '../api/management'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import { formatDate } from '../utils/format'

export default function AuditLogsPage() {
  const { data, pagination, loading, handlePageChange } = usePageData(getAuditLogs, { page: 1, limit: 50 })
  const columns = [
    { key: 'action', label: 'Action', render: r => <span style={{ fontWeight: 600, color: actionColor(r.action) }}>{r.action}</span> },
    { key: 'entity', label: 'Entity' },
    { key: 'entityId', label: 'Entity ID', render: r => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.entityId?.slice(0, 16) || '-'}</span> },
    { key: 'userId', label: 'User ID', render: r => r.userId ? <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.userId.slice(0, 12)}</span> : '-' },
    { key: 'metadata', label: 'Details', render: r => {
      try { const m = JSON.parse(r.metadata); return Object.entries(m).map(([k, v]) => `${k}: ${v}`).join(', ') } catch { return r.metadata?.slice(0, 40) || '-' }
    }},
    { key: 'createdAt', label: 'Date', render: r => formatDate(r.createdAt) },
  ]
  return (
    <div>
      <h2 style={{ margin: '0 0 16px' }}>Audit Logs ({pagination.total})</h2>
      <DataTable columns={columns} data={data} loading={loading} />
      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
    </div>
  )
}

function actionColor(action) {
  switch (action) {
    case 'CREATE': return '#10b981'
    case 'UPDATE':
    case 'UPDATE_STATUS': return '#f59e0b'
    case 'DELETE': return '#ef4444'
    case 'UPLOAD': return '#3b82f6'
    default: return '#6b7280'
  }
}
