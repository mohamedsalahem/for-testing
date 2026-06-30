import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, createProduct, updateProduct } from '../api/products'
import { getAllCategories } from '../api/categories'
import { getAllBrands } from '../api/brands'
import { uploadImage } from '../api/management'
import { useToast } from '../components/Toast'

export default function ProductFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const isEdit = !!id

  const [form, setForm] = useState({
    name: '', slug: '', description: '', price: '', compareAtPrice: '',
    brandId: '', categoryId: '', gender: '', isVisible: true, isNew: false, isEco: false,
    stock: 0, color: '', size: '',
  })
  const [images, setImages] = useState([])
  const [removedImageIds, setRemovedImageIds] = useState([])
  const [removedPublicIds, setRemovedPublicIds] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    Promise.all([getAllCategories(), getAllBrands()]).then(([catRes, brRes]) => {
      setCategories(catRes.categories || [])
      setBrands(brRes.brands || [])
    }).catch(() => {})
    if (isEdit) {
      getProduct(id).then(p => {
        setForm({
          name: p.name || '', slug: p.slug || '', description: p.description || '',
          price: p.price?.toString() || '', compareAtPrice: p.compareAtPrice?.toString() || '',
          brandId: p.brandId || '', categoryId: p.categoryId || '', gender: p.gender || '',
          isVisible: p.isVisible !== false, isNew: !!p.isNew, isEco: !!p.isEco,
          stock: p.stock ?? 0, color: p.color || '', size: p.size || '',
        })
        setImages((p.images || []).map(img => ({ ...img, _existing: true })))
      }).catch(() => navigate('/admin/products')).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [id, isEdit, navigate])

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return
    setUploading(true)
    try {
      for (const file of files) {
        const result = await uploadImage(file)
        if (result.url) {
          setImages(prev => [...prev, { url: result.url, publicId: result.publicId, alt: form.name, sortOrder: prev.length, _existing: false }])
        }
      }
      toast('Images uploaded')
    } catch (err) {
      toast('Upload failed: ' + err.message, 'error')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const removeImage = (idx) => {
    const img = images[idx]
    if (img._existing && img.id) {
      setRemovedImageIds(prev => [...prev, img.id])
      if (img.publicId) {
        setRemovedPublicIds(prev => [...prev, img.publicId])
      }
    }
    setImages(prev => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price || !form.brandId || !form.categoryId) {
      toast('Name, Price, Brand and Category are required', 'error')
      return
    }
    setSaving(true)
    try {
      const data = {
        ...form,
        price: parseFloat(form.price),
        compareAtPrice: form.compareAtPrice ? parseFloat(form.compareAtPrice) : null,
        stock: parseInt(form.stock) || 0,
        images: images.map((img, i) => ({
          id: img._existing ? img.id : undefined,
          url: img.url,
          publicId: img.publicId || '',
          alt: form.name,
          sortOrder: i,
        })),
      }
      if (isEdit) {
        data.removedImageIds = removedImageIds
        data.removedPublicIds = removedPublicIds
        await updateProduct(id, data)
        toast('Product updated')
      } else {
        await createProduct(data)
        toast('Product created')
      }
      navigate('/admin/products')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>Loading...</div>

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>{isEdit ? 'Edit Product' : 'New Product'}</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" style={btn.secondary} onClick={() => navigate('/admin/products')}>Cancel</button>
          <button type="submit" disabled={saving} style={{ ...btn.primary, opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <div style={card}>
          <h3 style={label}>Basic Information</h3>
          <div style={fieldRow}>
            <div style={field}>
              <label style={label}>Name *</label>
              <input value={form.name} onChange={e => handleChange('name', e.target.value)} style={input} placeholder="Product name" required />
            </div>
            <div style={field}>
              <label style={label}>Slug</label>
              <input value={form.slug} onChange={e => handleChange('slug', e.target.value)} style={input} placeholder="product-slug" />
            </div>
          </div>
          <div style={field}>
            <label style={label}>Description</label>
            <textarea value={form.description} onChange={e => handleChange('description', e.target.value)} style={{ ...input, minHeight: 100, resize: 'vertical' }} placeholder="Product description" />
          </div>
          <div style={fieldRow}>
            <div style={field}>
              <label style={label}>Price *</label>
              <input type="number" step="0.01" value={form.price} onChange={e => handleChange('price', e.target.value)} style={input} required />
            </div>
            <div style={field}>
              <label style={label}>Compare At Price</label>
              <input type="number" step="0.01" value={form.compareAtPrice} onChange={e => handleChange('compareAtPrice', e.target.value)} style={input} />
            </div>
            <div style={field}>
              <label style={label}>Stock</label>
              <input type="number" value={form.stock} onChange={e => handleChange('stock', e.target.value)} style={input} />
            </div>
          </div>
          <div style={fieldRow}>
            <div style={field}>
              <label style={label}>Brand *</label>
              <select value={form.brandId} onChange={e => handleChange('brandId', e.target.value)} style={input} required>
                <option value="">Select brand</option>
                {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div style={field}>
              <label style={label}>Category *</label>
              <select value={form.categoryId} onChange={e => handleChange('categoryId', e.target.value)} style={input} required>
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div>
          <div style={card}>
            <h3 style={label}>Settings</h3>
            <div style={field}>
              <label style={label}>Gender</label>
              <select value={form.gender} onChange={e => handleChange('gender', e.target.value)} style={input}>
                <option value="">None</option>
                <option value="H">Men</option>
                <option value="F">Women</option>
                <option value="B">Boy</option>
                <option value="G">Girl</option>
              </select>
            </div>
            <div style={field}>
              <label style={label}>Color</label>
              <input value={form.color} onChange={e => handleChange('color', e.target.value)} style={input} placeholder="e.g. Black" />
            </div>
            <div style={field}>
              <label style={label}>Size</label>
              <input value={form.size} onChange={e => handleChange('size', e.target.value)} style={input} placeholder="e.g. 42" />
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                <input type="checkbox" checked={form.isVisible} onChange={e => handleChange('isVisible', e.target.checked)} />
                Visible
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                <input type="checkbox" checked={form.isNew} onChange={e => handleChange('isNew', e.target.checked)} />
                New
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                <input type="checkbox" checked={form.isEco} onChange={e => handleChange('isEco', e.target.checked)} />
                Eco
              </label>
            </div>
          </div>

          <div style={{ ...card, marginTop: 16 }}>
            <h3 style={label}>Images</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {images.map((img, i) => (
                <div key={i} style={{ position: 'relative', width: 80, height: 80, borderRadius: 6, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button type="button" onClick={() => removeImage(i)} style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', borderRadius: '50%', width: 20, height: 20, fontSize: 12, cursor: 'pointer', lineHeight: '20px', textAlign: 'center' }}>&times;</button>
                </div>
              ))}
            </div>
            <label style={{ display: 'inline-block', padding: '8px 16px', backgroundColor: '#f1f5f9', border: '1px dashed #cbd5e1', borderRadius: 6, cursor: 'pointer', fontSize: 13, color: '#475569' }}>
              {uploading ? 'Uploading...' : '+ Add Images'}
              <input type="file" accept="image/*" multiple onChange={handleUpload} style={{ display: 'none' }} disabled={uploading} />
            </label>
          </div>
        </div>
      </div>
    </form>
  )
}

const input = {
  width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6,
  fontSize: 14, boxSizing: 'border-box', outline: 'none',
  fontFamily: 'inherit',
}
const card = { backgroundColor: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }
const label = { display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600, color: '#374151', marginTop: 0 }
const field = { marginBottom: 12, flex: 1 }
const fieldRow = { display: 'flex', gap: 12 }

const btn = {
  primary: { padding: '8px 20px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 13 },
  secondary: { padding: '8px 20px', backgroundColor: '#fff', color: '#475569', border: '1px solid #d1d5db', borderRadius: 6, cursor: 'pointer', fontSize: 13 },
}
