import { useState } from 'react'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/categories'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

export default function CategoriesPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getCategories, { page: 1, limit: 50 })
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({ name: '', slug: '', isVisible: true })
  const [saving, setSaving] = useState(false)

  const openCreate = () => {
    setForm({ name: '', slug: '', isVisible: true })
    setModal('create')
  }
  const openEdit = (cat) => {
    setForm({ name: cat.name, slug: cat.slug, isVisible: cat.isVisible, parentId: cat.parentId || '' })
    setModal('edit')
    setForm._id = cat.id
  }
  const handleSave = async () => {
    if (!form.name) return
    setSaving(true)
    try {
      if (modal === 'create') await createCategory(form)
      else await updateCategory(form._id, form)
      setModal(null)
      refresh()
    } catch (e) { alert(e.message) } finally { setSaving(false) }
  }
  const handleDelete = async () => {
    if (!deleteTarget) return
    try { await deleteCategory(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) }
  }

  const columns = [
    { key: 'name', label: 'Name', render: r => <strong>{r.name}</strong> },
    { key: 'slug', label: 'Slug' },
    { key: 'parent', label: 'Parent', render: r => r.Parent?.name || '-' },
    { key: 'productCount', label: 'Products', align: 'right', render: r => r._count?.Product ?? 0 },
    { key: 'isVisible', label: 'Visible', render: r => r.isVisible ? '✓' : '✗' },
    { key: 'actions', label: '', width: 80, render: r => (
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: 6 }}>
        <button style={btn.small} onClick={() => openEdit(r)}>Edit</button>
        <button style={{ ...btn.small, color: '#dc2626' }} onClick={() => setDeleteTarget(r)}>Del</button>
      </div>
    )},
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Categories ({pagination.total})</h2>
        <button style={btn.primary} onClick={openCreate}>+ New Category</button>
      </div>
      <DataTable columns={columns} data={data} loading={loading} />
      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Category' : 'Edit Category'} width={500}>
        <div style={field}><label style={label}>Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={input} /></div>
        <div style={field}><label style={label}>Slug</label><input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} style={input} /></div>
        <div style={field}><label style={label}><input type="checkbox" checked={form.isVisible} onChange={e => setForm({ ...form, isVisible: e.target.checked })} /> Visible</label></div>
        <button onClick={handleSave} disabled={saving} style={{ ...btn.primary, marginTop: 12 }}>{saving ? 'Saving...' : 'Save'}</button>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Category" message={`Delete "${deleteTarget?.name}"?`} />
    </div>
  )
}

const input = { width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' }
const field = { marginBottom: 12 }
const label = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 600, color: '#374151' }
const btn = {
  primary: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 },
  small: { padding: '4px 10px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 },
}
