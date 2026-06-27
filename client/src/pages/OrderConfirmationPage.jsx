import { useState, useEffect } from 'react'
import { useLocation, useSearchParams, Link } from 'react-router-dom'
import { getOrderById } from '../api/orders'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead } from '../components/SEOHead'

function OrderConfirmationPage() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [order, setOrder] = useState(location.state?.order || null)
  const [loading, setLoading] = useState(!order && !!searchParams.get('orderId'))
  const [error, setError] = useState(null)
  const orderId = order?.id || searchParams.get('orderId') || null
  const items = order?.OrderItem || []

  useEffect(() => {
    if (order) return
    const id = searchParams.get('orderId')
    if (!id) return
    setLoading(true)
    setError(null)
    getOrderById(id)
      .then((data) => setOrder(data))
      .catch((err) => setError(err.message || 'Failed to load order'))
      .finally(() => setLoading(false))
  }, [order, searchParams])

  if (!orderId && !loading) {
    return (
      <div id="parent">
        <SEOHead title="Order Confirmation" description="Your order has been confirmed." noindex />
        <div id="contenu" className="panier_contenu">
          <div id="emptyCart">
            <div className="panier_title">No order information</div>
            <p>We could not find any order to confirm. If you placed an order, check your order history.</p>
            <div>
              <Link to="/orders" className="btn btn-small btn-noir">
                <i className="icon-flecheGauche"></i> View My Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div id="parent">
        <SEOHead title="Order Confirmation" description="Your order has been confirmed." noindex />
        <div id="contenu">
          <LoadingState>Loading order details...</LoadingState>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div id="parent">
        <SEOHead title="Order Confirmation" description="Your order has been confirmed." noindex />
        <div id="contenu">
          <ErrorState message={error} />
          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <Link to="/orders" className="btn btn-noir">View My Orders</Link>
          </div>
        </div>
      </div>
    )
  }

    return (
      <div id="parent">
        <SEOHead title="Order Confirmation" description="Your order has been confirmed." noindex />
      <div id="contenu" className="panier_contenu">
        <div className="panier_title">Order Confirmed!</div>
      <div style={{ maxWidth: '500px', margin: '0 auto', padding: '1rem' }}>
        <p>Thank you for your purchase.</p>
        {orderId && (
          <p>Order ID: <strong>{orderId}</strong></p>
        )}
      </div>

      {items.length > 0 && (
        <div className="panier_resume">
          <div  className="panier_summary_line"><span>Items</span></div>
          {items.map(item => (
            <div key={item.id || item.productId} className="panier_product_line" style={{ border: 'none' }}>
              <div className="panier_product_info">
                <div className="panier_product_name">{item.productName || item.name} x{item.quantity}</div>
              </div>
              <div className="panier_product_price">${((item.totalPrice || item.unitPrice * item.quantity) || 0).toFixed(2)}</div>
            </div>
          ))}
          <div className="panier_summary_total">
            <span>Total</span>
            <span>${(order.total || 0).toFixed(2)}</span>
          </div>
        </div>
      )}

      <div className="panier_bottom_content" style={{ textAlign: 'center' }}>
        <Link to="/orders" className="btn btn-rouge">View My Orders</Link>
        <Link to="/" className="btn btn-noir" style={{ marginLeft: '1rem' }}>Continue Shopping</Link>
      </div>
    </div>
    </div>
  )
}

export default OrderConfirmationPage
