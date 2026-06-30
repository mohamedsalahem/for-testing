import { useState } from 'react'
import { getNotifications, createNotification, deleteNotification } from '../api/management'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { formatDate } from '../utils/format'

export default function NotificationsPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getNotifications, { page: 1, limit: 50 })
  const [modal, setModal] = useState(null); const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({ type: 'info', title: '', message: '' }); const [saving, setSaving] = useState(false)
  const handleSave = async () => {
    if (!form.title) return; setSaving(true)
    try { await createNotification(form); setModal(null); refresh() } catch (e) { alert(e.message) } finally { setSaving(false) }
  }
  const handleDelete = async () => { try { await deleteNotification(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) } }
  const columns = [
    { key: 'type', label: 'Type', render: r => <span style={{ fontWeight: 600 }}>{r.type}</span> },
    { key: 'title', label: 'Title', render: r => <strong>{r.title}</strong> },
    { key: 'user', label: 'User', render: r => r.User?.email || 'All' },
    { key: 'read', label: 'Read', render: r => r.read ? '✓' : '✗' },
    { key: 'createdAt', label: 'Date', render: r => formatDate(r.createdAt) },
    { key: 'actions', label: '', width: 60, render: r => (
      <div onClick={e => e.stopPropagation()}><button style={{ ...btn.small, color: '#dc2626' }} onClick={() => setDeleteTarget(r)}>Del</button></div>
    )},
  ]
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}><h2 style={{ margin: 0 }}>Notifications ({pagination.total})</h2><button style={btn.primary} onClick={() => { setForm({ type: 'info', title: '', message: '' }); setModal('create') }}>+ New</button></div>
      <DataTable columns={columns} data={data} loading={loading} /><Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title="New Notification" width={500}>
        <div style={fieldRow}>
          <div style={{ flex: 1 }}><label style={label}>Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={input}><option value="info">Info</option><option value="order_confirmation">Order</option><option value="promo">Promo</option></select></div>
          <div style={{ flex: 1 }}><label style={label}>Title</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={input} /></div>
        </div>
        <div style={field}><label style={label}>Message</label><textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} style={{ ...input, minHeight: 80 }} /></div>
        <button onClick={handleSave} disabled={saving} style={{ ...btn.primary, marginTop: 12 }}>{saving ? 'Saving...' : 'Save'}</button>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Notification" message={`Delete "${deleteTarget?.title}"?`} />
    </div>
  )
}
const input = { width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' }
const field = { marginBottom: 12 }; const fieldRow = { display: 'flex', gap: 12 }; const label = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 600, color: '#374151' }
const btn = { primary: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }, small: { padding: '4px 10px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 } }
