import { useState } from 'react'
import { getInfluencers, createInfluencer, updateInfluencer, deleteInfluencer } from '../api/management'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { formatDate } from '../utils/format'

export default function InfluencersPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getInfluencers, { page: 1, limit: 20 })
  const [modal, setModal] = useState(null); const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({ username: '', brand: '', link: '' }); const [saving, setSaving] = useState(false)
  const openCreate = () => { setForm({ username: '', brand: '', link: '' }); setModal('create') }
  const openEdit = (i) => { setForm({ username: i.username || '', brand: i.brand || '', link: i.link || '', image: i.image || '' }); setForm._id = i.id; setModal('edit') }
  const handleSave = async () => {
    if (!form.username) return; setSaving(true)
    try { if (modal === 'create') await createInfluencer(form); else await updateInfluencer(form._id, form); setModal(null); refresh() } catch (e) { alert(e.message) } finally { setSaving(false) }
  }
  const handleDelete = async () => { try { await deleteInfluencer(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) } }
  const columns = [
    { key: 'username', label: 'Username', render: r => <strong>{r.username || '-'}</strong> },
    { key: 'brand', label: 'Brand', render: r => r.brand || '-' },
    { key: 'image', label: 'Image', render: r => r.image ? '✓' : '-' },
    { key: 'hasVideo', label: 'Video', render: r => r.hasVideo ? '✓' : '-' },
    { key: 'createdAt', label: 'Created', render: r => formatDate(r.createdAt) },
    { key: 'actions', label: '', width: 80, render: r => (
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: 6 }}>
        <button style={btn.small} onClick={() => openEdit(r)}>Edit</button>
        <button style={{ ...btn.small, color: '#dc2626' }} onClick={() => setDeleteTarget(r)}>Del</button>
      </div>
    )},
  ]
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}><h2 style={{ margin: 0 }}>Influencers ({pagination.total})</h2><button style={btn.primary} onClick={openCreate}>+ New Influencer</button></div>
      <DataTable columns={columns} data={data} loading={loading} /><Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Influencer' : 'Edit Influencer'} width={500}>
        <div style={fieldRow}><div style={{ flex: 1 }}><label style={label}>Username</label><input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} style={input} /></div><div style={{ flex: 1 }}><label style={label}>Brand</label><input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} style={input} /></div></div>
        <div style={field}><label style={label}>Image URL</label><input value={form.image || ''} onChange={e => setForm({ ...form, image: e.target.value })} style={input} /></div>
        <div style={field}><label style={label}>Link</label><input value={form.link} onChange={e => setForm({ ...form, link: e.target.value })} style={input} /></div>
        <button onClick={handleSave} disabled={saving} style={{ ...btn.primary, marginTop: 12 }}>{saving ? 'Saving...' : 'Save'}</button>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Influencer" message={`Delete "${deleteTarget?.username}"?`} />
    </div>
  )
}
const input = { width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' }
const field = { marginBottom: 12 }; const fieldRow = { display: 'flex', gap: 12 }; const label = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 600, color: '#374151' }
const btn = { primary: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }, small: { padding: '4px 10px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 } }
