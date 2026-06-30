import { useState } from 'react'
import { getHomeBrands, createHomeBrand, updateHomeBrand, deleteHomeBrand } from '../api/management'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

export default function HomeBrandsPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getHomeBrands, { page: 1, limit: 50 })
  const [modal, setModal] = useState(null); const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({ name: '', image: '', link: '', groupName: 'brands', sortOrder: 0 }); const [saving, setSaving] = useState(false)
  const openCreate = () => { setForm({ name: '', image: '', link: '', groupName: 'brands', sortOrder: 0 }); setModal('create') }
  const openEdit = (b) => { setForm({ name: b.name, image: b.image || '', link: b.link || '', groupName: b.groupName || 'brands', sortOrder: b.sortOrder || 0 }); setForm._id = b.id; setModal('edit') }
  const handleSave = async () => {
    if (!form.name) return; setSaving(true)
    try { if (modal === 'create') await createHomeBrand(form); else await updateHomeBrand(form._id, form); setModal(null); refresh() } catch (e) { alert(e.message) } finally { setSaving(false) }
  }
  const handleDelete = async () => { try { await deleteHomeBrand(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) } }
  const columns = [
    { key: 'name', label: 'Name', render: r => <strong>{r.name}</strong> },
    { key: 'image', label: 'Image', render: r => r.image ? '✓' : '-' },
    { key: 'groupName', label: 'Group' },
    { key: 'sortOrder', label: 'Order', align: 'right' },
    { key: 'actions', label: '', width: 80, render: r => (
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: 6 }}>
        <button style={btn.small} onClick={() => openEdit(r)}>Edit</button>
        <button style={{ ...btn.small, color: '#dc2626' }} onClick={() => setDeleteTarget(r)}>Del</button>
      </div>
    )},
  ]
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}><h2 style={{ margin: 0 }}>Home Brands ({pagination.total})</h2><button style={btn.primary} onClick={openCreate}>+ New</button></div>
      <DataTable columns={columns} data={data} loading={loading} /><Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Home Brand' : 'Edit Home Brand'} width={500}>
        <div style={field}><label style={label}>Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={input} /></div>
        <div style={field}><label style={label}>Image URL</label><input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} style={input} /></div>
        <div style={fieldRow}><div style={{ flex: 1 }}><label style={label}>Link</label><input value={form.link} onChange={e => setForm({ ...form, link: e.target.value })} style={input} /></div><div style={{ flex: 1 }}><label style={label}>Group</label><input value={form.groupName} onChange={e => setForm({ ...form, groupName: e.target.value })} style={input} /></div></div>
        <div style={field}><label style={label}>Sort Order</label><input type="number" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} style={input} /></div>
        <button onClick={handleSave} disabled={saving} style={{ ...btn.primary, marginTop: 12 }}>{saving ? 'Saving...' : 'Save'}</button>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Home Brand" message={`Delete "${deleteTarget?.name}"?`} />
    </div>
  )
}
const input = { width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' }
const field = { marginBottom: 12 }; const fieldRow = { display: 'flex', gap: 12 }; const label = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 600, color: '#374151' }
const btn = { primary: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }, small: { padding: '4px 10px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 } }
