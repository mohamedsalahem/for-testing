import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getInvoice, downloadInvoice, regenerateInvoice } from '../api/invoices'
import { useToast } from '../components/Toast'
import { formatCurrency, formatDate, statusColor, statusLabel } from '../utils/format'

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getInvoice(id).then(setInvoice).catch(() => navigate('/admin/invoices')).finally(() => setLoading(false))
  }, [id, navigate])

  const handleDownload = async () => {
    try {
      await downloadInvoice(id)
      toast('Invoice downloaded')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const handleRegenerate = async () => {
    try {
      await regenerateInvoice(id)
      toast('Invoice regenerated')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>Loading...</div>
  if (!invoice) return null

  const order = invoice.Order || {}
  const user = order.User || {}
  const items = order.items || invoice.Order?.OrderItem || []

  return (
    <div>
      <button onClick={() => navigate('/admin/invoices')} style={btn.back}>← Back to Invoices</button>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '12px 0 20px' }}>
        <h2 style={{ margin: 0 }}>Invoice {invoice.invoiceNumber}</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleDownload} style={btn.action}>Download PDF</button>
          <button onClick={handleRegenerate} style={btn.action}>Regenerate</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={card}>
          <h4 style={{ margin: '0 0 8px', fontSize: 14, color: '#6b7280' }}>Customer</h4>
          <div style={{ fontWeight: 600 }}>{[user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || 'N/A'}</div>
          {user.email && <div style={{ color: '#6b7280', fontSize: 13 }}>{user.email}</div>}
          {order.shippingAddress && <div style={{ color: '#6b7280', fontSize: 13, marginTop: 4 }}>{order.shippingAddress}</div>}
        </div>
        <div style={card}>
          <h4 style={{ margin: '0 0 8px', fontSize: 14, color: '#6b7280' }}>Summary</h4>
          <div style={{ fontSize: 13, lineHeight: 1.8 }}>
            <div>Invoice #: {invoice.invoiceNumber}</div>
            <div>Order: <a href="#" onClick={(e) => { e.preventDefault(); navigate(`/admin/orders/${order.id}`) }} style={{ color: '#2563eb' }}>{order.id?.slice(0, 12)}</a></div>
            <div>Status: <span style={{ color: statusColor(invoice.status), fontWeight: 600 }}>{statusLabel(invoice.status)}</span></div>
            <div style={{ color: '#6b7280' }}>{formatDate(invoice.createdAt)}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={card}>
          <h4 style={{ margin: '0 0 8px', fontSize: 14, color: '#6b7280' }}>Totals</h4>
          <div style={{ fontSize: 13, lineHeight: 1.8 }}>
            <div>Subtotal: {formatCurrency(invoice.subtotal)}</div>
            {invoice.discount > 0 && <div>Discount: -{formatCurrency(invoice.discount)}</div>}
            <div>Shipping: {invoice.shipping === 0 ? 'Free' : formatCurrency(invoice.shipping)}</div>
            <div>Tax: {formatCurrency(invoice.tax)}</div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Total: {formatCurrency(invoice.total)}</div>
          </div>
        </div>
        <div style={card}>
          <h4 style={{ margin: '0 0 8px', fontSize: 14, color: '#6b7280' }}>Payment</h4>
          <div style={{ fontSize: 13, lineHeight: 1.8 }}>
            <div>Method: {order.paymentMethod || 'N/A'}</div>
            <div>Currency: {invoice.currency}</div>
            <div>Order Status: <span style={{ color: statusColor(order.status), fontWeight: 600 }}>{statusLabel(order.status)}</span></div>
          </div>
        </div>
      </div>

      <div style={card}>
        <h4 style={{ margin: '0 0 12px', fontSize: 14, color: '#6b7280' }}>Items ({items.length})</h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              {['Product', 'Unit Price', 'Qty', 'Total'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 12px', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={item.id || idx}>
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
const btn = {
  back: { padding: '6px 12px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 13, color: '#475569' },
  action: { padding: '8px 16px', backgroundColor: '#2563eb', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, color: '#fff', fontWeight: 500 },
}
