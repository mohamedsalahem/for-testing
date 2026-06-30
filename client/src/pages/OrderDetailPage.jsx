import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getOrderById, requestReturn, getReturnStatus } from '../api/orders'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { optimizeCloudinaryUrl } from '../utils/cloudinary'
import { SEOHead } from '../components/SEOHead'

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
  const [returnReason, setReturnReason] = useState('')
  const [returnSubmitting, setReturnSubmitting] = useState(false)
  const [returnError, setReturnError] = useState('')
  const [returnSuccess, setReturnSuccess] = useState(false)
  const [existingReturn, setExistingReturn] = useState(null)
  const [showReturnForm, setShowReturnForm] = useState(false)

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

  if (loading) return <LoadingState>Loading order...</LoadingState>
  if (error) return <ErrorState message={error} />
  if (!order) {
    return (
      <div id="parent">
        <SEOHead title="Order Details" description="View order details." noindex />
        <div id="contenu" className="panier_contenu">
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

  const sc = STATUS_COLORS[order.status] || { bg: '#eee', color: '#666' }
  const items = order.OrderItem || []

    return (
      <div id="parent">
        <SEOHead title="Order Details" description="View order details." noindex />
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
                  <img src={optimizeCloudinaryUrl(item.productImage, 150)} alt={item.productName} />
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

      {order.status === 'delivered' && !existingReturn && !returnSuccess && (
        <div style={{ marginTop: '1.5rem' }}>
          {!showReturnForm ? (
            <button onClick={() => setShowReturnForm(true)} className="btn btn-small btn-vert">
              <i className="icon-flecheGauche"></i> Request Return
            </button>
          ) : (
            <form onSubmit={handleReturnSubmit} style={{ maxWidth: '500px' }}>
              <div className="line">
                <div className="label">Reason for return</div>
                <textarea
                  className="inputGrey"
                  rows="4"
                  placeholder="Tell us why you are returning this item (min 10 characters)"
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  style={{ width: '100%', resize: 'vertical' }}
                />
              </div>
              {returnError && <div className="registration_error">{returnError}</div>}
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
        <div style={{ marginTop: '1rem' }}>
          <div className="success" style={{ color: '#3c763d', background: '#dff0d8', padding: '0.75rem', borderRadius: '3px' }}>
            Return request submitted successfully. We will review your request and get back to you.
          </div>
        </div>
      )}

      {existingReturn && (
        <div style={{ marginTop: '1.5rem' }}>
          <div className="panier_summary_line" style={{ padding: '0.75rem', background: '#fcf3cf', borderRadius: '3px' }}>
            <strong>Return Request Status:</strong> {existingReturn.status}
            {existingReturn.reason && <div style={{ marginTop: '0.25rem', fontSize: '12px', color: '#666' }}>Reason: {existingReturn.reason}</div>}
          </div>
        </div>
      )}

      <div style={{ marginTop: '1.5rem' }}>
        <Link className="btn btn-small btn-noir" to="/orders"><i className="icon-flecheGauche"></i> Back to Orders</Link>
      </div>
    </div>
    </div>
  )
}

export default OrderDetailPage
