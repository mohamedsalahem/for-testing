import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getOrderById } from '../api/orders'

const STATUS_COLORS = {
  pending: { bg: '#fcf3cf', color: '#8a6d3b' },
  confirmed: { bg: '#d9edf7', color: '#31708f' },
  shipped: { bg: '#d9edf7', color: '#31708f' },
  delivered: { bg: '#dff0d8', color: '#3c763d' },
  cancelled: { bg: '#f2dede', color: '#a94442' },
}

function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getOrderById(id)
      .then((data) => setOrder(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="loading">Loading order...</div>
  if (error) return <div className="error">{error}</div>
  if (!order) return <div className="error">Order not found</div>

  const sc = STATUS_COLORS[order.status] || { bg: '#eee', color: '#666' }
  const items = order.OrderItem || []

  return (
    <div id="parent">
    <div id="contenu" className="panier_contenu">
      <div className="panier_title">
        Order #{order.id}
        <span style={{
          display: 'inline-block',
          marginLeft: '1rem',
          padding: '2px 8px',
          borderRadius: '3px',
          fontSize: '12px',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          verticalAlign: 'middle',
          background: sc.bg,
          color: sc.color,
        }}>
          {order.status}
        </span>
      </div>

      <div className="panier_summary_line" style={{ padding: '0.75rem 0', fontSize: '13px', color: '#666' }}>
        Placed on {new Date(order.createdAt).toLocaleDateString()}
      </div>

      <div id="panier_content">
        <div id="panier_gauche" style={{ width: '100%' }}>
          {items.map((item) => (
            <div key={item.id} className="panier_product_line">
              {item.productImage && (
                <div className="panier_product_img">
                  <img src={item.productImage} alt={item.productName} />
                </div>
              )}
              <div className="panier_product_info">
                {item.brandName && <div className="panier_product_brand">{item.brandName}</div>}
                <div className="panier_product_name">{item.productName}</div>
              </div>
              <div className="panier_product_quantity">
                <span className="qty_value">x{item.quantity}</span>
              </div>
              <div className="panier_product_price">${(item.totalPrice || item.unitPrice * item.quantity).toFixed(2)}</div>
            </div>
          ))}
        </div>
      </div>

      <div id="panier_droit" className="panier_summary" style={{ width: '300px', marginTop: '1rem' }}>
        <div className="panier_summary_line">
          <span>Subtotal</span>
          <span>${(order.subtotal || 0).toFixed(2)}</span>
        </div>
        <div className="panier_summary_line">
          <span>Shipping</span>
          <span>${(order.shipping || 0).toFixed(2)}</span>
        </div>
        <div className="panier_summary_total">
          <span>Total</span>
          <span>${(order.total || 0).toFixed(2)}</span>
        </div>
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <Link className="btn btn-small btn-noir" to="/orders"><i className="icon-flecheGauche"></i> Back to Orders</Link>
      </div>
    </div>
    </div>
  )
}

export default OrderDetailPage
