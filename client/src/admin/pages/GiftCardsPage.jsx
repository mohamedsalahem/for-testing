import { useState } from 'react'
import { getGiftCards, createGiftCard, updateGiftCard, deleteGiftCard } from '../api/management'
import usePageData from '../hooks/usePageData'
import DataTable from '../components/DataTable'
import Pagination from '../components/Pagination'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { formatDate, formatCurrency } from '../utils/format'

export default function GiftCardsPage() {
  const { data, pagination, loading, handlePageChange, refresh } = usePageData(getGiftCards, { page: 1, limit: 20 })
  const [modal, setModal] = useState(null); const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({ code: '', balance: '' }); const [saving, setSaving] = useState(false)
  const openCreate = () => { setForm({ code: '', balance: '' }); setModal('create') }
  const openEdit = (c) => { setForm({ code: c.code, balance: c.balance?.toString() || '', isRedeemed: c.isRedeemed, expiresAt: c.expiresAt || '' }); setForm._id = c.id; setModal('edit') }
  const handleSave = async () => {
    if (!form.code || !form.balance) return; setSaving(true)
    try { if (modal === 'create') await createGiftCard(form); else await updateGiftCard(form._id, form); setModal(null); refresh() } catch (e) { alert(e.message) } finally { setSaving(false) }
  }
  const handleDelete = async () => { try { await deleteGiftCard(deleteTarget.id); setDeleteTarget(null); refresh() } catch (e) { alert(e.message) } }
  const columns = [
    { key: 'code', label: 'Code', render: r => <strong style={{ fontFamily: 'monospace' }}>{r.code}</strong> },
    { key: 'balance', label: 'Balance', align: 'right', render: r => formatCurrency(r.balance) },
    { key: 'isRedeemed', label: 'Redeemed', render: r => r.isRedeemed ? '✓' : '✗' },
    { key: 'expiresAt', label: 'Expires', render: r => r.expiresAt ? formatDate(r.expiresAt) : '-' },
    { key: 'actions', label: '', width: 80, render: r => (
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: 6 }}>
        <button style={btn.small} onClick={() => openEdit(r)}>Edit</button>
        <button style={{ ...btn.small, color: '#dc2626' }} onClick={() => setDeleteTarget(r)}>Del</button>
      </div>
    )},
  ]
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}><h2 style={{ margin: 0 }}>Gift Cards ({pagination.total})</h2><button style={btn.primary} onClick={openCreate}>+ New Card</button></div>
      <DataTable columns={columns} data={data} loading={loading} /><Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Gift Card' : 'Edit Gift Card'} width={450}>
        <div style={fieldRow}>
          <div style={{ flex: 1 }}><label style={label}>Code</label><input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} style={input} /></div>
          <div style={{ flex: 1 }}><label style={label}>Balance</label><input type="number" step="0.01" value={form.balance} onChange={e => setForm({ ...form, balance: e.target.value })} style={input} /></div>
        </div>
        <button onClick={handleSave} disabled={saving} style={{ ...btn.primary, marginTop: 12 }}>{saving ? 'Saving...' : 'Save'}</button>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Gift Card" message={`Delete "${deleteTarget?.code}"?`} />
    </div>
  )
}
const input = { width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' }
const field = { marginBottom: 12 }; const fieldRow = { display: 'flex', gap: 12 }; const label = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 600, color: '#374151' }
const btn = { primary: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 }, small: { padding: '4px 10px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 12 } }
