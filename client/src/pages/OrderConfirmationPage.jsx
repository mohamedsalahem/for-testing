import { useLocation, useSearchParams, Link } from 'react-router-dom'

function OrderConfirmationPage() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const order = location.state?.order
  const orderId = order?.id || searchParams.get('orderId') || null
  const items = order?.OrderItem || []

  return (
    <div id="parent">
    <div id="contenu" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>&#10003;</div>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Order Confirmed!</h1>
      <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '0.25rem' }}>
        Thank you for your purchase.
      </p>
      {orderId && (
        <p style={{ fontSize: '1rem', color: '#333', marginBottom: '1.5rem' }}>
          Order ID: <strong>{orderId}</strong>
        </p>
      )}

      {items.length > 0 && (
        <div style={{ maxWidth: '500px', margin: '0 auto 2rem', textAlign: 'left', border: '1px solid #ddd', borderRadius: '4px', padding: '1rem' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '0.75rem', fontSize: '14px' }}>Items</div>
          {items.map(item => (
            <div key={item.id || item.productId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '0.25rem 0', borderBottom: '1px solid #eee' }}>
              <span>{item.productName || item.name} x{item.quantity}</span>
              <span>${((item.totalPrice || item.unitPrice * item.quantity) || 0).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 'bold', padding: '0.5rem 0', marginTop: '0.5rem', borderTop: '2px solid #333' }}>
            <span>Total</span>
            <span>${(order.total || 0).toFixed(2)}</span>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/orders" className="btn btn-rouge" style={{ padding: '0.75rem 2rem' }}>
          View My Orders
        </Link>
        <Link to="/" className="btn btn-noir" style={{ padding: '0.75rem 2rem' }}>
          Continue Shopping
        </Link>
      </div>
    </div>
    </div>
  )
}

export default OrderConfirmationPage
