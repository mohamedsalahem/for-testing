import { getReviews, deleteReview } from '../api/management'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import ConfirmDialog from '../components/ConfirmDialog'
import { useState } from 'react'
import { formatDate } from '../utils/format'

export default function ReviewsPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getReviews, { page: 1, limit: 20 })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const handleDelete = async () => { try { await deleteReview(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) } }
  const columns = [
    { key: 'product', label: 'Product', render: r => r.Product?.name || '-' },
    { key: 'user', label: 'User', render: r => r.User?.email || '-' },
    { key: 'rating', label: 'Rating', render: r => '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating) },
    { key: 'comment', label: 'Comment', render: r => (r.comment || '').slice(0, 60) },
    { key: 'createdAt', label: 'Date', render: r => formatDate(r.createdAt) },
    { key: 'actions', label: '', width: 60, render: r => (
      <div onClick={e => e.stopPropagation()}><button style={{ ...btn.small, color: '#dc2626' }} onClick={() => setDeleteTarget(r)}>Del</button></div>
    )},
  ]
  return (
    <div>
      <h2 style={{ margin: '0 0 16px' }}>Reviews ({pagination.total})</h2>
      <DataTable columns={columns} data={data} loading={loading} />
      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Review" message="Delete this review?" />
    </div>
  )
}
const btn = { small: { padding: '4px 10px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 } }
