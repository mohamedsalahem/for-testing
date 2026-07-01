import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getOrders } from '../api/orders'
import Pagination from '../components/Pagination'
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
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

function OrderCard({ order }) {
  const st = STATUS_STYLES[order.status] || { background: '#eee', color: '#666' }
  const items = order.OrderItem || []
  const firstImage = items[0]?.productImage

  return (
    <Link
      to={`/orders/${order.id}`}
      style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
    >
      <div
        className="panier_line"
        style={{
          padding: '1rem',
          borderBottom: '1px solid #e6e6e6',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          cursor: 'pointer',
          transition: 'background 0.15s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = '#fafafa' }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
      >
        {firstImage && (
          <div style={{ width: 50, height: 60, flexShrink: 0, overflow: 'hidden', borderRadius: 3 }}>
            <LazyImage
              src={firstImage}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: '0.85em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            Order #{order.id}
          </div>
          <div style={{ fontSize: '0.75em', color: '#888', marginTop: '0.15em' }}>
            {formatDate(order.createdAt)}
          </div>
          <div style={{ fontSize: '0.75em', color: '#aaa', marginTop: '0.1em' }}>
            {items.length} item{items.length !== 1 ? 's' : ''}
            {items.length > 0 && ` · ${items[0].productName}${items.length > 1 ? ` +${items.length - 1}` : ''}`}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95em' }}>
            ${(order.total || 0).toFixed(2)}
          </div>
          <span style={{
            display: 'inline-block',
            marginTop: '0.25rem',
            padding: '2px 7px',
            borderRadius: '3px',
            fontSize: '10px',
            fontWeight: 600,
            textTransform: 'uppercase',
            background: st.background,
            color: st.color,
          }}>
            {order.status}
          </span>
        </div>
      </div>
    </Link>
  )
}

function OrdersPage() {
  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getOrders({ page, limit: 10 })
      .then((result) => setData(result))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [page])

  const orders = data?.orders || []
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 }

  if (loading) {
    return (
      <div id="parent">
        <SEOHead title="My Orders" description="View your order history." noindex />
        <div id="contenu">
          <LoadingState>Loading orders...</LoadingState>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div id="parent">
        <SEOHead title="My Orders" description="View your order history." noindex />
        <div id="contenu">
          <ErrorState message={error} />
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div id="parent">
        <SEOHead title="My Orders" description="View your order history." noindex />
        <div id="contenu">
          <div id="emptyCart">
            <div className="panier_title">No orders found</div>
            <p>You haven't placed any orders yet.</p>
            <div>
              <Link className="btn btn-small btn-noir" to="/women/shoes">
                <i className="icon-flecheGauche"></i>Start Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div id="parent">
      <SEOHead title="My Orders" description="View your order history." noindex />
      <div id="contenu">
        <div className="panier_title" style={{ marginBottom: '1.5rem' }}>
          My Orders ({pagination.total})
        </div>

        <div id="panier_content" style={{ border: '1px solid #e6e6e6', borderRadius: 4, overflow: 'hidden' }}>
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>

        <div id="adv_pagination">
          <br className="fin-div" />
          <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  )
}

export default OrdersPage
