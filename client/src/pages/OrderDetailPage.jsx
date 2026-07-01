import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getOrderById, requestReturn, getReturnStatus } from '../api/orders'
import { getInvoiceByOrder, downloadInvoice } from '../api/invoices'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import LazyImage from '../components/LazyImage'
import { SEOHead } from '../components/SEOHead'

const STATUS_STYLES = {
  pending: { background: '#fcf3cf', color: '#8a6d3b' },
  confirmed: { background: '#d9edf7', color: '#31708f' },
  shipped: { background: '#d9edf7', color: '#31708f' },
  delivered: { background: '#dff0d8', color: '#3c763d' },
  cancelled: { background: '#f2dede', color: '#a94442' },
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-US', {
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

function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [returnReason, setReturnReason] = useState('')
  const [returnSubmitting, setReturnSubmitting] = useState(false)
  const [returnError, setReturnError] = useState('')
  const [returnSuccess, setReturnSuccess] = useState(false)
  const [existingReturn, setExistingReturn] = useState(null)
  const [showReturnForm, setShowReturnForm] = useState(false)
  const [invoiceInfo, setInvoiceInfo] = useState(null)
  const [invoiceLoading, setInvoiceLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getOrderById(id)
      .then((data) => setOrder(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!order) return
    getReturnStatus(id)
      .then((data) => {
        if (data.hasReturnRequest) setExistingReturn(data)
      })
      .catch(() => {})
    setInvoiceLoading(true)
    getInvoiceByOrder(id)
      .then((data) => setInvoiceInfo(data))
      .catch(() => {})
      .finally(() => setInvoiceLoading(false))
  }, [id, order])

  async function handleReturnSubmit(e) {
    e.preventDefault()
    setReturnError('')
    if (returnReason.length < 10) {
      setReturnError('Please provide a reason (minimum 10 characters).')
      return
    }
    setReturnSubmitting(true)
    try {
      await requestReturn(id, returnReason)
      setReturnSuccess(true)
      setShowReturnForm(false)
      const status = await getReturnStatus(id)
      if (status.hasReturnRequest) setExistingReturn(status)
    } catch (err) {
      setReturnError(err.message || 'Failed to submit return request.')
    } finally {
      setReturnSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div id="parent">
        <SEOHead title="Order Details" description="View order details." noindex />
        <div id="contenu">
          <LoadingState>Loading order...</LoadingState>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div id="parent">
        <SEOHead title="Order Details" description="View order details." noindex />
        <div id="contenu">
          <ErrorState message={error} />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div id="parent">
        <SEOHead title="Order Details" description="View order details." noindex />
        <div id="contenu">
          <div id="emptyCart">
            <div className="panier_title">Order not found</div>
            <p>The order you are looking for could not be found.</p>
            <div>
              <Link className="btn btn-small btn-noir" to="/orders">
                <i className="icon-flecheGauche"></i> Back to Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const st = STATUS_STYLES[order.status] || { background: '#eee', color: '#666' }
  const items = order.OrderItem || []
  const subtotal = order.subtotal ?? items.reduce((s, i) => s + (i.totalPrice || i.unitPrice * i.quantity), 0)
  const discount = order.discount ?? 0
  const giftCardApplied = order.giftCardApplied ?? 0
  const shipping = order.shipping ?? 0
  const total = order.total ?? 0

  return (
    <div id="parent">
      <SEOHead title="Order Details" description="View order details." noindex />
      <div id="contenu">
        <div className="panier_container" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div className="panier_title" style={{ margin: 0, fontSize: '1.4em' }}>
              Order #{order.id}
            </div>
            <span style={{
              display: 'inline-block',
              padding: '3px 10px',
              borderRadius: '3px',
              fontSize: '12px',
              fontWeight: 600,
              textTransform: 'uppercase',
              background: st.background,
              color: st.color,
            }}>
              {order.status}
            </span>
          </div>

          <div style={{ border: '1px solid #e6e6e6', borderRadius: '4px', marginBottom: '1rem' }}>
            <div style={{ ...sectionStyle }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <div style={labelStyle}>Placed on</div>
                  <div style={{ fontSize: '0.9em' }}>{formatDate(order.createdAt)}</div>
                </div>
                {order.updatedAt && order.updatedAt !== order.createdAt && (
                  <div>
                    <div style={labelStyle}>Last updated</div>
                    <div style={{ fontSize: '0.9em' }}>{formatDate(order.updatedAt)}</div>
                  </div>
                )}
                <div>
                  <div style={labelStyle}>Payment</div>
                  <div style={{ fontSize: '0.9em', textTransform: 'capitalize' }}>{order.paymentMethod || 'N/A'}</div>
                </div>
              </div>
            </div>

            {order.shippingAddress && (
              <div style={{ ...sectionStyle }}>
                <div style={labelStyle}>Shipping Address</div>
                <div style={{ fontSize: '0.9em', color: '#555', lineHeight: 1.5, marginTop: '0.25em' }}>{order.shippingAddress}</div>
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
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', flex: 1, minWidth: 0 }}>
                      {item.productImage && (
                        <div style={{ width: 60, height: 70, flexShrink: 0, overflow: 'hidden', borderRadius: 3 }}>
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

              <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #e6e6e6' }}>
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
                <span style={{ fontWeight: 700 }}>${total.toFixed(2)}</span>
              </div>
            </div>
          )}

          {order.status === 'delivered' && !existingReturn && !returnSuccess && (
            <div style={{ marginBottom: '1rem' }}>
              {!showReturnForm ? (
                <button onClick={() => setShowReturnForm(true)} className="btn btn-small btn-vert">
                  <i className="icon-flecheGauche"></i> Request Return
                </button>
              ) : (
                <form onSubmit={handleReturnSubmit} style={{ border: '1px solid #e6e6e6', borderRadius: 4, padding: '1.25rem', maxWidth: '500px' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9em', marginBottom: '0.75rem' }}>Reason for return</div>
                  <textarea
                    className="inputGrey"
                    rows="4"
                    placeholder="Tell us why you are returning this item (min 10 characters)"
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    style={{ width: '100%', resize: 'vertical', boxSizing: 'border-box' }}
                  />
                  {returnError && <div className="registration_error" style={{ marginTop: '0.5rem' }}>{returnError}</div>}
                  <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                    <button type="submit" className="btn btn-small btn-vert" disabled={returnSubmitting}>
                      {returnSubmitting ? 'Submitting...' : 'Submit Return Request'}
                    </button>
                    <button type="button" onClick={() => { setShowReturnForm(false); setReturnError('') }} className="btn btn-small btn-noir">
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {returnSuccess && (
            <div style={{ marginBottom: '1rem', border: '1px solid #dff0d8', borderRadius: 4, padding: '0.75rem 1rem', background: '#dff0d8', color: '#3c763d', fontSize: '0.9em' }}>
              Return request submitted successfully. We will review your request and get back to you.
            </div>
          )}

          {existingReturn && (
            <div style={{ marginBottom: '1rem', border: '1px solid #fcf3cf', borderRadius: 4, padding: '0.75rem 1rem', background: '#fcf3cf', fontSize: '0.9em' }}>
              <strong>Return Request Status:</strong> {existingReturn.status}
              {existingReturn.reason && <div style={{ marginTop: '0.25rem', color: '#666' }}>Reason: {existingReturn.reason}</div>}
            </div>
          )}

          <div className="panier_bottom_content" style={{ padding: '0 0 2rem', display: 'flex', gap: '0.5rem' }}>
            <Link className="btn btn-small btn-noir" to="/orders" style={{ display: 'inline-block' }}>
              <i className="icon-flecheGauche"></i> Back to Orders
            </Link>
            {invoiceInfo && !invoiceLoading && (
              <button
                type="button"
                className="btn btn-small btn-vert"
                style={{ display: 'inline-block' }}
                onClick={async () => {
                  try {
                    await downloadInvoice(invoiceInfo.id)
                  } catch (err) {
                    alert(err.message || 'Download failed')
                  }
                }}
              >
                <i className="icon-telecharger"></i> Download Invoice
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage
