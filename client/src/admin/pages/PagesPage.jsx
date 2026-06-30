import { useState } from 'react'
import { getPages, createPage, updatePage, deletePage } from '../api/management'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { formatDate, truncate } from '../utils/format'

export default function PagesPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getPages, { page: 1, limit: 50 })
  const [modal, setModal] = useState(null); const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({ title: '', slug: '', content: '', isPublished: true }); const [saving, setSaving] = useState(false)
  const openCreate = () => { setForm({ title: '', slug: '', content: '', isPublished: true }); setModal('create') }
  const openEdit = (p) => { setForm({ title: p.title, slug: p.slug, content: p.content, isPublished: p.isPublished }); setForm._id = p.id; setModal('edit') }
  const handleSave = async () => {
    if (!form.title) return; setSaving(true)
    try { if (modal === 'create') await createPage(form); else await updatePage(form._id, form); setModal(null); refresh() } catch (e) { alert(e.message) } finally { setSaving(false) }
  }
  const handleDelete = async () => { try { await deletePage(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) } }
  const columns = [
    { key: 'title', label: 'Title', render: r => <strong>{r.title}</strong> },
    { key: 'slug', label: 'Slug' },
    { key: 'isPublished', label: 'Published', render: r => r.isPublished ? '✓' : '✗' },
    { key: 'updatedAt', label: 'Updated', render: r => formatDate(r.updatedAt) },
    { key: 'actions', label: '', width: 80, render: r => (
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: 6 }}>
        <button style={btn.small} onClick={() => openEdit(r)}>Edit</button>
        <button style={{ ...btn.small, color: '#dc2626' }} onClick={() => setDeleteTarget(r)}>Del</button>
      </div>
    )},
  ]
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}><h2 style={{ margin: 0 }}>CMS Pages ({pagination.total})</h2><button style={btn.primary} onClick={openCreate}>+ New Page</button></div>
      <DataTable columns={columns} data={data} loading={loading} /><Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Page' : 'Edit Page'} width={700}>
        <div style={fieldRow}>
          <div style={{ flex: 1 }}><label style={label}>Title</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={input} /></div>
          <div style={{ flex: 1 }}><label style={label}>Slug</label><input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} style={input} /></div>
        </div>
        <div style={field}><label style={label}>Content (JSON)</label><textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} style={{ ...input, minHeight: 200, fontFamily: 'monospace', fontSize: 12 }} /></div>
        <div style={field}><label style={label}><input type="checkbox" checked={form.isPublished} onChange={e => setForm({ ...form, isPublished: e.target.checked })} /> Published</label></div>
        <button onClick={handleSave} disabled={saving} style={{ ...btn.primary, marginTop: 12 }}>{saving ? 'Saving...' : 'Save'}</button>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Page" message={`Delete "${deleteTarget?.title}"?`} />
    </div>
  )
}
const input = { width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' }
const field = { marginBottom: 12 }; const fieldRow = { display: 'flex', gap: 12 }
const label = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 600, color: '#374151' }
const btn = { primary: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }, small: { padding: '4px 10px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 } }
