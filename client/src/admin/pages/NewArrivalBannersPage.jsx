import { useState, useEffect } from 'react'
import { getNewArrivalBanners, updateNewArrivalBanner, uploadImage } from '../api/management'
import Modal from '../components/Modal'

const LABELS = { shoes: 'Shoes', clothes: 'Clothes', bags: 'Bags' }

export default function NewArrivalBannersPage() {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm] = useState({ image: '', bgImage: '' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    try {
      setLoading(true)
      const res = await getNewArrivalBanners()
      setBanners(res.banners || [])
    } catch (e) {
      alert('Failed to load banners: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openEdit = (b) => {
    setForm({ image: b.image || '', bgImage: b.bgImage || '' })
    setEditTarget(b)
  }

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const res = await uploadImage(file)
      setForm(prev => ({ ...prev, [field]: res.url || res.image }))
    } catch (err) {
      alert('Upload failed: ' + err.message)
    }
  }

  const handleSave = async () => {
    if (!editTarget) return
    setSaving(true)
    try {
      await updateNewArrivalBanner(editTarget.type, form)
      setEditTarget(null)
      await load()
    } catch (e) {
      alert('Failed to update: ' + e.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Loading...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>New Arrival Banners ({banners.length})</h2>
      </div>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {banners.map(b => (
          <div key={b.type} style={{
            width: 300, border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden', background: '#fff',
          }}>
            <div style={{ height: 220, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {b.image ? <img src={b.image} alt={LABELS[b.type]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <span style={{ color: '#9ca3af' }}>No image</span>}
            </div>
            <div style={{ padding: 12 }}>
              <h3 style={{ margin: '0 0 4px', fontSize: 16, textTransform: 'capitalize' }}>{LABELS[b.type] || b.type}</h3>
              <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>Type: {b.type}</div>
              <button style={{
                padding: '6px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13,
              }} onClick={() => openEdit(b)}>Edit Image</button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title={`Edit ${editTarget ? LABELS[editTarget.type] : ''} Banner`} width={500}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14 }}>Image</label>
            {form.image && (
              <div style={{ marginBottom: 8, borderRadius: 4, overflow: 'hidden', maxHeight: 200 }}>
                <img src={form.image} alt="" style={{ width: '100%', maxHeight: 200, objectFit: 'cover' }} />
              </div>
            )}
            <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'image')} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14 }}>Background Image (optional)</label>
            {form.bgImage && (
              <div style={{ marginBottom: 8, borderRadius: 4, overflow: 'hidden', maxHeight: 100 }}>
                <img src={form.bgImage} alt="" style={{ width: '100%', maxHeight: 100, objectFit: 'cover' }} />
              </div>
            )}
            <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'bgImage')} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14 }}>Image URL (or use upload)</label>
              <input type="text" value={form.image} onChange={e => setForm(prev => ({ ...prev, image: e.target.value }))}
                style={{ width: '100%', padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 4, fontSize: 13 }} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14 }}>Background Image URL</label>
            <input type="text" value={form.bgImage} onChange={e => setForm(prev => ({ ...prev, bgImage: e.target.value }))}
              style={{ width: '100%', padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 4, fontSize: 13 }} />
          </div>
          <button onClick={handleSave} disabled={saving} style={{
            padding: '8px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14, alignSelf: 'flex-start',
          }}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
