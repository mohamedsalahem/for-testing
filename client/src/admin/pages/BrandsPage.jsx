import { useState } from 'react'
import { getBrands, createBrand, updateBrand, deleteBrand } from '../api/brands'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

export default function BrandsPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getBrands, { page: 1, limit: 50 })
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({ name: '', slug: '', isVisible: true, isFeatured: false })
  const [saving, setSaving] = useState(false)

  const openCreate = () => { setForm({ name: '', slug: '', isVisible: true, isFeatured: false }); setModal('create') }
  const openEdit = (b) => { setForm({ name: b.name, slug: b.slug, isVisible: b.isVisible, isFeatured: b.isFeatured, description: b.description || '', link: b.link || '' }); setForm._id = b.id; setModal('edit') }
  const handleSave = async () => {
    if (!form.name) return; setSaving(true)
    try { if (modal === 'create') await createBrand(form); else await updateBrand(form._id, form); setModal(null); refresh() } catch (e) { alert(e.message) } finally { setSaving(false) }
  }
  const handleDelete = async () => { try { await deleteBrand(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) } }

  const columns = [
    { key: 'name', label: 'Name', render: r => <strong>{r.name}</strong> },
    { key: 'slug', label: 'Slug' },
    { key: 'products', label: 'Products', align: 'right', render: r => r._count?.Product ?? 0 },
    { key: 'isFeatured', label: 'Featured', render: r => r.isFeatured ? '⭐' : '-' },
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
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}><h2 style={{ margin: 0 }}>Brands ({pagination.total})</h2><button style={btn.primary} onClick={openCreate}>+ New Brand</button></div>
      <DataTable columns={columns} data={data} loading={loading} />
      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Brand' : 'Edit Brand'}>
        <div style={field}><label style={label}>Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={input} /></div>
        <div style={field}><label style={label}>Slug</label><input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} style={input} /></div>
        <div style={field}><label style={label}>Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ ...input, minHeight: 80 }} /></div>
        <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
          <label style={{ fontSize: 13 }}><input type="checkbox" checked={form.isVisible} onChange={e => setForm({ ...form, isVisible: e.target.checked })} /> Visible</label>
          <label style={{ fontSize: 13 }}><input type="checkbox" checked={form.isFeatured} onChange={e => setForm({ ...form, isFeatured: e.target.checked })} /> Featured</label>
        </div>
        <button onClick={handleSave} disabled={saving} style={{ ...btn.primary, marginTop: 12 }}>{saving ? 'Saving...' : 'Save'}</button>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Brand" message={`Delete "${deleteTarget?.name}"?`} />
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
