import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getOrder, updateOrderStatus } from '../api/orders'
import { formatCurrency, formatDate, statusColor, statusLabel } from '../utils/format'

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

export default function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    getOrder(id).then(setOrder).catch(() => navigate('/admin/orders')).finally(() => setLoading(false))
  }, [id, navigate])

  const handleStatusChange = async (status) => {
    setUpdating(true)
    try { await updateOrderStatus(id, status); setOrder(prev => ({ ...prev, status })) } catch (e) { alert(e.message) } finally { setUpdating(false) }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>Loading...</div>
  if (!order) return null

  return (
    <div>
      <button onClick={() => navigate('/admin/orders')} style={btn.back}>← Back to Orders</button>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '12px 0 20px' }}>
        <h2 style={{ margin: 0 }}>Order #{order.id?.slice(0, 12)}</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: statusColor(order.status) }}>{statusLabel(order.status)}</span>
          <select value={order.status} onChange={e => handleStatusChange(e.target.value)} disabled={updating} style={{ padding: '6px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 }}>
            {STATUSES.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={card}>
          <h4 style={{ margin: '0 0 8px', fontSize: 14, color: '#6b7280' }}>Customer</h4>
          <div style={{ fontWeight: 600 }}>{order.user ? `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim() || 'Guest' : 'Guest'}</div>
          {order.user?.email && <div style={{ color: '#6b7280', fontSize: 13 }}>{order.user.email}</div>}
        </div>
        <div style={card}>
          <h4 style={{ margin: '0 0 8px', fontSize: 14, color: '#6b7280' }}>Summary</h4>
          <div style={{ fontSize: 13, lineHeight: 1.8 }}>
            <div>Subtotal: {formatCurrency(order.subtotal)}</div>
            <div>Shipping: {formatCurrency(order.shipping)}</div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Total: {formatCurrency(order.total)}</div>
            <div style={{ color: '#6b7280' }}>{formatDate(order.createdAt)}</div>
          </div>
        </div>
      </div>

      <div style={card}>
        <h4 style={{ margin: '0 0 12px', fontSize: 14, color: '#6b7280' }}>Items ({order.items?.length || 0})</h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead><tr>{['Product', 'Price', 'Qty', 'Total'].map(h => <th key={h} style={{ textAlign: 'left', padding: '8px 12px', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>{h}</th>)}</tr></thead>
          <tbody>
            {order.items?.map(item => (
              <tr key={item.id}>
                <td style={{ padding: '8px 12px', borderBottom: '1px solid #f1f5f9' }}>{item.productName}</td>
                <td style={{ padding: '8px 12px', borderBottom: '1px solid #f1f5f9' }}>{formatCurrency(item.unitPrice)}</td>
                <td style={{ padding: '8px 12px', borderBottom: '1px solid #f1f5f9' }}>{item.quantity}</td>
                <td style={{ padding: '8px 12px', borderBottom: '1px solid #f1f5f9', fontWeight: 600 }}>{formatCurrency(item.totalPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const card = { backgroundColor: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }
const btn = { back: { padding: '6px 12px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 13, color: '#475569' } }
