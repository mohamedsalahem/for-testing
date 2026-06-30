import { useNavigate } from 'react-router-dom'
import { getProducts, deleteProduct, duplicateProduct } from '../api/products'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import ConfirmDialog from '../components/ConfirmDialog'
import { useState } from 'react'
import { formatCurrency, formatDate, truncate, statusColor } from '../utils/format'

export default function ProductsPage() {
  const navigate = useNavigate()
  const { data, pagination, loading, params, updateParams, handlePageChange, refresh } = usePageData(getProducts, { page: 1, limit: 20 })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [search, setSearch] = useState('')

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteProduct(deleteTarget.id)
      setDeleteTarget(null)
      refresh()
    } catch (e) { alert(e.message) }
  }

  const handleDuplicate = async (id) => {
    try {
      await duplicateProduct(id)
      refresh()
    } catch (e) { alert(e.message) }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    updateParams({ search, page: 1 })
  }

  const columns = [
    { key: 'name', label: 'Name', render: r => <strong>{truncate(r.name, 40)}</strong> },
    { key: 'price', label: 'Price', align: 'right', render: r => formatCurrency(r.price) },
    { key: 'stock', label: 'Stock', align: 'right', render: r => (
      <span style={{ color: r.stock <= 5 ? '#ef4444' : '#10b981', fontWeight: 600 }}>{r.stock ?? 0}</span>
    )},
    { key: 'brand', label: 'Brand', render: r => r.brand?.name || '-' },
    { key: 'category', label: 'Category', render: r => r.category?.name || '-' },
    { key: 'isVisible', label: 'Status', render: r => (
      <span style={{ color: statusColor(r.isVisible), fontWeight: 500 }}>{r.isVisible ? 'Visible' : 'Hidden'}</span>
    )},
    { key: 'createdAt', label: 'Created', render: r => formatDate(r.createdAt) },
    { key: 'actions', label: 'Actions', width: 160, render: r => (
      <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
        <button style={btn.small} onClick={() => navigate(`/admin/products/${r.id}/edit`)}>Edit</button>
        <button style={btn.small} onClick={() => handleDuplicate(r.id)}>Copy</button>
        <button style={{ ...btn.small, backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }} onClick={() => setDeleteTarget(r)}>Del</button>
      </div>
    )},
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>Products ({pagination.total})</h2>
        <button style={btn.primary} onClick={() => navigate('/admin/products/new')}>+ New Product</button>
      </div>
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search products..."
          style={{ flex: 1, padding: '8px 14px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14 }}
        />
        <button type="submit" style={btn.primary}>Search</button>
      </form>
      <DataTable columns={columns} data={data} loading={loading} onRowClick={r => navigate(`/admin/products/${r.id}/edit`)} />
      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Product" message={`Delete "${deleteTarget?.name}"? This is a soft delete.`} />
    </div>
  )
}

const btn = {
  primary: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 },
  small: { padding: '4px 10px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 },
}
