import { useState, useEffect } from 'react'
import { useLocation, useSearchParams, Link } from 'react-router-dom'
import { getOrderById } from '../api/orders'
import LazyImage from '../components/LazyImage'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead } from '../components/SEOHead'

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

const sectionStyle = {
  borderBottom: '1px solid #e6e6e6',
  padding: '0.75rem 1.25rem',
  fontSize: '1.1em',
}

const labelStyle = {
  fontSize: '0.85em',
  color: '#888',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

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

  const subtotal = order?.subtotal ?? items.reduce((s, i) => s + (i.totalPrice || i.unitPrice * i.quantity), 0)
  const discount = order?.discount ?? 0
  const giftCardApplied = order?.giftCardApplied ?? 0
  const shipping = order?.shipping ?? 0
  const total = order?.total ?? 0
  const isPaid = giftCardApplied >= total - discount + shipping

  if (!orderId && !loading) {
    return (
      <div id="parent">
        <SEOHead title="Order Confirmation" description="Your order has been confirmed." noindex />
        <div id="contenu">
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
      <SEOHead title="Order Confirmed" description="Your order has been confirmed." noindex />
      <div id="contenu">
        <div className="panier_container" style={{ maxWidth: '720px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', padding: '2rem 1rem 1.5rem' }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: '#2ecc71',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: '0.75rem',
            }}>
              <span style={{ color: '#fff', fontSize: 28, lineHeight: 1 }}>&#10003;</span>
            </div>
            <div className="panier_title" style={{ fontSize: '1.6em', margin: '0 0 0.25rem' }}>Order Confirmed</div>
            <p style={{ color: '#555', fontSize: '1.1em' }}>
              Thank you for your purchase. Your order has been placed successfully.
            </p>
          </div>

          <div style={{ border: '1px solid #e6e6e6', borderRadius: '4px', marginBottom: '1rem' }}>
            <div style={{ ...sectionStyle }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={labelStyle}>Order ID</div>
                  <div style={{ fontSize: '0.9em', wordBreak: 'break-all' }}>{orderId}</div>
                </div>
                <div>
                  <div style={labelStyle}>Date</div>
                  <div style={{ fontSize: '0.9em' }}>{formatDate(order?.createdAt)}</div>
                </div>
                <div>
                  <div style={labelStyle}>Status</div>
                  <div style={{ textTransform: 'capitalize', fontSize: '0.9em' }}>{order?.status || 'Pending'}</div>
                </div>
              </div>
            </div>

            {order?.shippingAddress && (
              <div style={{ ...sectionStyle }}>
                <div style={labelStyle}>Shipping Address</div>
                <div style={{ fontSize: '0.9em', color: '#555', lineHeight: 1.5, marginTop: '0.25em' }}>{order.shippingAddress}</div>
              </div>
            )}

            {order?.paymentMethod && (
              <div style={{ ...sectionStyle, borderBottom: 'none' }}>
                <div style={labelStyle}>Payment Method</div>
                <div style={{ fontSize: '0.9em', color: '#555', textTransform: 'capitalize', marginTop: '0.25em' }}>{order.paymentMethod}</div>
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div style={{ border: '1px solid #e6e6e6', borderRadius: '4px', marginBottom: '1rem' }}>
              <div style={{ ...sectionStyle, background: '#fafafa' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9em' }}>Items ({items.length})</span>
              </div>
              {items.map((item) => (
                <div key={item.id || item.productId} className="panier_line" style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #e6e6e6' }}>
                  <div className="panier_product_description" style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', justifyContent: 'space-between', border: 'none', padding: 0 }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', flex: 1 }}>
                      {item.productImage && (
                        <div style={{ width: 60, height: 70, flexShrink: 0, overflow: 'hidden', borderRadius: 2 }}>
                          <LazyImage
                            src={item.productImage}
                            alt={item.productName}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                      )}
                      <div className="panier_product_description_infos" style={{ padding: 0, minHeight: 0 }}>
                        <div className="panier_product_name" style={{ fontSize: '0.9em', fontWeight: 600 }}>
                          {item.productName}
                        </div>
                        {item.brandName && (
                          <div style={{ fontSize: '0.8em', color: '#888' }}>{item.brandName}</div>
                        )}
                        <div style={{ fontSize: '0.8em', color: '#666', marginTop: '0.15em' }}>
                          Qty: {item.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="panier_productTotalPrice" style={{ whiteSpace: 'nowrap', fontSize: '0.9em' }}>
                      ${(item.totalPrice || item.unitPrice * item.quantity).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}

              <div className="panier_product_total" style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #e6e6e6' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9em', padding: '0.15rem 0' }}>
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9em', padding: '0.15rem 0', color: '#27ae60' }}>
                    <span>Discount</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9em', padding: '0.15rem 0' }}>
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                </div>
                {giftCardApplied > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9em', padding: '0.15rem 0', color: '#8e44ad' }}>
                    <span>Gift Card</span>
                    <span>-${giftCardApplied.toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 1rem', fontSize: '1.1em' }}>
                <span style={{ fontWeight: 600 }}>Total</span>
                <span style={{ fontWeight: 700 }}>{isPaid ? 'Paid' : `$${total.toFixed(2)}`}</span>
              </div>
            </div>
          )}

          <div className="panier_bottom_content" style={{ textAlign: 'center', padding: '1.5rem 0 2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/orders" className="btn btn-rouge" style={{ display: 'inline-block' }}>
                <i className="icon-flecheGauche"></i> View My Orders
              </Link>
              <Link to="/" className="btn btn-noir" style={{ display: 'inline-block' }}>
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderConfirmationPage
