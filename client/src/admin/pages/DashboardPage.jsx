import { useState, useEffect } from 'react'
import { getDashboardStats } from '../api/management'
import StatCard from '../components/StatCard'
import { formatCurrency, formatDate, statusColor, statusLabel } from '../utils/format'

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>Loading dashboard...</div>
  if (!stats) return <div style={{ textAlign: 'center', padding: 40, color: '#dc2626' }}>Failed to load dashboard</div>

  return (
    <div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        <StatCard label="Total Revenue" value={formatCurrency(stats.revenue?.total)} sub={`This month: ${formatCurrency(stats.revenue?.thisMonth)}`} color="#10b981" />
        <StatCard label="Total Orders" value={stats.orders?.total} sub={`This month: ${stats.orders?.thisMonth}`} color="#2563eb" />
        <StatCard label="Total Users" value={stats.users?.total} color="#8b5cf6" />
        <StatCard label="Total Products" value={stats.products?.total} sub={`Low stock: ${stats.products?.lowStock}`} color={stats.products?.lowStock > 0 ? '#ef4444' : '#10b981'} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Recent Orders</h3>
          <div style={{ fontSize: 13 }}>
            {stats.recentOrders?.slice(0, 8).map(order => (
              <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <div style={{ fontWeight: 500, color: '#1e293b' }}>{order.user || 'Guest'}</div>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>{formatDate(order.createdAt)}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600 }}>{formatCurrency(order.total)}</div>
                  <span style={{ color: statusColor(order.status), fontSize: 12, fontWeight: 500 }}>{statusLabel(order.status)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Top Products</h3>
          <div style={{ fontSize: 13 }}>
            {stats.topProducts?.slice(0, 8).map((p, i) => (
              <div key={p.productId || i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: '#1e293b' }}>{p.name || 'Unknown'}</span>
                <span style={{ fontWeight: 600, color: '#2563eb' }}>{p.sold} sold</span>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Orders by Status</h3>
          <div style={{ fontSize: 13 }}>
            {stats.orders?.byStatus && Object.entries(stats.orders.byStatus).map(([status, count]) => (
              <div key={status} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: statusColor(status), fontWeight: 500 }}>{statusLabel(status)}</span>
                <span style={{ fontWeight: 600 }}>{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Recent Users</h3>
          <div style={{ fontSize: 13 }}>
            {stats.recentUsers?.slice(0, 8).map(user => (
              <div key={user.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: '#1e293b' }}>{user.firstName || user.lastName ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : user.email}</span>
                <span style={{ color: '#94a3b8', fontSize: 12 }}>{formatDate(user.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  card: {
    backgroundColor: '#fff', borderRadius: 10, padding: 20,
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  },
  cardTitle: {
    margin: '0 0 12px', fontSize: 15, fontWeight: 600, color: '#1e293b',
  },
}
