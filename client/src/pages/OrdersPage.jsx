import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getOrders } from '../api/orders'
import Pagination from '../components/Pagination'
import { SEOHead } from '../components/SEOHead'

const STATUS_COLORS = {
  pending: { bg: '#fcf3cf', color: '#8a6d3b' },
  confirmed: { bg: '#d9edf7', color: '#31708f' },
  shipped: { bg: '#d9edf7', color: '#31708f' },
  delivered: { bg: '#dff0d8', color: '#3c763d' },
  cancelled: { bg: '#f2dede', color: '#a94442' },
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

  if (loading) return <div className="loading">Loading orders...</div>
  if (error) return <div className="error">Failed to load orders.</div>

  const orders = data?.orders || []
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 }

  if (orders.length === 0) {
    return (
      <div id="emptyCart">
        <SEOHead title="My Orders" description="View your order history." noindex />
        <div className="panier_title">No orders found</div>
        <p>You haven't placed any orders yet.</p>
        <div>
          <Link className="btn btn-small btn-noir" to="/women/shoes"><i className="icon-flecheGauche"></i>Start Shopping</Link>
        </div>
      </div>
    )
  }

    return (
      <div id="parent">
        <SEOHead title="My Orders" description="View your order history." noindex />
      <div id="contenu">
        <div className="panier_title">My Orders ({pagination.total})</div>

      <div id="panier_content">
        {orders.map((order) => {
          const sc = STATUS_COLORS[order.status] || { bg: '#eee', color: '#666' }
          return (
            <Link key={order.id} to={`/orders/${order.id}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <div className="panier_product_line" style={{ alignItems: 'center', cursor: 'pointer' }}>
                <div className="panier_product_info" style={{ flex: '2' }}>
                  <div className="panier_product_brand">Order #{order.id}</div>
                  <div className="panier_product_name" style={{ fontSize: '12px', color: '#666' }}>
                    {new Date(order.createdAt).toLocaleDateString()} — {order.OrderItem?.length || 0} item{(order.OrderItem?.length || 0) !== 1 ? 's' : ''}
                  </div>
                </div>
                <div className="panier_product_price">${(order.total || 0).toFixed(2)}</div>
                <div style={{ padding: '0.5rem' }}>
                  <span style={{
                    display: 'inline-block',
                    padding: '2px 8px',
                    borderRadius: '3px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    background: sc.bg,
                    color: sc.color,
                  }}>
                    {order.status}
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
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
