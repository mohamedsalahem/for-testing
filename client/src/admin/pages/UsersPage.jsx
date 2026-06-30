import { getUsers, deleteUser } from '../api/users'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import ConfirmDialog from '../components/ConfirmDialog'
import { useState } from 'react'
import { formatDate } from '../utils/format'

export default function UsersPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getUsers, { page: 1, limit: 20 })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const handleDelete = async () => { try { await deleteUser(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) } }
  const columns = [
    { key: 'email', label: 'Email', render: r => <strong>{r.email}</strong> },
    { key: 'name', label: 'Name', render: r => `${r.firstName || ''} ${r.lastName || ''}`.trim() || '-' },
    { key: 'role', label: 'Role', render: r => <span style={{ fontWeight: 600 }}>{r.role}</span> },
    { key: 'emailVerified', label: 'Verified', render: r => r.emailVerified ? '✓' : '✗' },
    { key: 'createdAt', label: 'Joined', render: r => formatDate(r.createdAt) },
    { key: 'actions', label: '', width: 60, render: r => (
      <div onClick={e => e.stopPropagation()}><button style={{ ...btn.small, color: '#dc2626' }} onClick={() => setDeleteTarget(r)}>Disable</button></div>
    )},
  ]
  return (
    <div>
      <h2 style={{ margin: '0 0 16px' }}>Customers ({pagination.total})</h2>
      <DataTable columns={columns} data={data} loading={loading} />
      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Disable User" message={`Disable "${deleteTarget?.email}"?`} />
    </div>
  )
}
const btn = { small: { padding: '4px 10px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 } }
