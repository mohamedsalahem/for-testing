import { useState } from 'react'
import { getTrends, createTrend, updateTrend, deleteTrend } from '../api/management'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { formatDate } from '../utils/format'

export default function TrendsPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getTrends, { page: 1, limit: 20 })
  const [modal, setModal] = useState(null); const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({ title: '', subtitle: '', image: '' }); const [saving, setSaving] = useState(false)
  const openCreate = () => { setForm({ title: '', subtitle: '', image: '' }); setModal('create') }
  const openEdit = (t) => { setForm({ title: t.title, subtitle: t.subtitle || '', image: t.image || '' }); setForm._id = t.id; setModal('edit') }
  const handleSave = async () => {
    if (!form.title) return; setSaving(true)
    try { if (modal === 'create') await createTrend(form); else await updateTrend(form._id, form); setModal(null); refresh() } catch (e) { alert(e.message) } finally { setSaving(false) }
  }
  const handleDelete = async () => { try { await deleteTrend(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) } }
  const columns = [
    { key: 'title', label: 'Title', render: r => <strong>{r.title}</strong> },
    { key: 'subtitle', label: 'Subtitle', render: r => r.subtitle || '-' },
    { key: 'image', label: 'Image', render: r => r.image ? '✓' : '-' },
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
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}><h2 style={{ margin: 0 }}>Trends ({pagination.total})</h2><button style={btn.primary} onClick={openCreate}>+ New Trend</button></div>
      <DataTable columns={columns} data={data} loading={loading} /><Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Trend' : 'Edit Trend'} width={500}>
        <div style={field}><label style={label}>Title</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={input} /></div>
        <div style={field}><label style={label}>Subtitle</label><input value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} style={input} /></div>
        <div style={field}><label style={label}>Image URL</label><input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} style={input} /></div>
        <button onClick={handleSave} disabled={saving} style={{ ...btn.primary, marginTop: 12 }}>{saving ? 'Saving...' : 'Save'}</button>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Trend" message={`Delete "${deleteTarget?.title}"?`} />
    </div>
  )
}
const input = { width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' }
const field = { marginBottom: 12 }; const label = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 600, color: '#374151' }
const btn = { primary: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }, small: { padding: '4px 10px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 } }
