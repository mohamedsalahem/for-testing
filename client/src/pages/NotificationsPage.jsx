import { useState, useEffect, useCallback } from 'react'
import { useApp, useAppDispatch } from '../context/AppContext'
import { getNotifications, markAsRead, markAllAsRead, deleteNotification, getUnreadCount } from '../api/notifications'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import Pagination from '../components/Pagination'
import { SEOHead } from '../components/SEOHead'

function timeAgo(dateString) {
  const now = Date.now()
  const date = new Date(dateString).getTime()
  const diff = now - date
  const seconds = Math.floor(diff / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateString).toLocaleDateString()
}

function typeIcon(type, icon) {
  if (icon) {
    const icons = {
      'shopping-cart': '🛒',
      'package': '📦',
      'user': '👤',
      'check-circle': '✅',
      'x-circle': '❌',
      'gift': '🎁',
      'tag': '🏷️',
      'bell': '🔔',
    }
    return icons[icon] || '🔔'
  }
  const typeIcons = {
    ORDER: '🛒',
    COUPON: '🏷️',
    RETURN: '📦',
    REVIEW: '⭐',
    ACCOUNT: '👤',
    PROMOTION: '🎉',
    SYSTEM: '🔔',
    WISHLIST: '❤️',
    GIFTCARD: '🎁',
    ADMIN: '🔔',
  }
  return typeIcons[type] || '🔔'
}

function NotificationsPage() {
  const { user, refreshNotificationCount } = useApp()
  const dispatch = useAppDispatch()
  const [notifications, setNotifications] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(null)
  const [page, setPage] = useState(1)
  const limit = 20

  const fetchNotifications = useCallback(async (p) => {
    if (!user) return
    setLoading(true)
    setFetchError(null)
    try {
      const data = await getNotifications({ page: p, limit })
      setNotifications(data.notifications || [])
      setPagination(data.pagination || null)
    } catch (err) {
      setFetchError(err.message || 'Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchNotifications(page)
  }, [page, fetchNotifications])

  async function handleMarkAsRead(id) {
    try {
      await markAsRead(id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      )
      const count = await getUnreadCount()
      dispatch({ type: 'SET_NOTIFICATION_COUNT', payload: count.unreadCount })
    } catch {}
  }

  async function handleMarkAllAsRead() {
    try {
      await markAllAsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      dispatch({ type: 'SET_NOTIFICATION_COUNT', payload: 0 })
    } catch {}
  }

  async function handleDelete(id) {
    try {
      await deleteNotification(id)
      setNotifications((prev) => prev.filter((n) => n.id !== id))
      if (refreshNotificationCount) refreshNotificationCount()
    } catch {}
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  if (!user) {
    return (
      <div id="content">
        <SEOHead title="Notifications" description="View your notifications" />
        <div id="emptyCart">
          <div className="panier_title">Notifications</div>
          <p>Please sign in to view your notifications.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div id="content">
        <SEOHead title="Notifications" description="View your notifications" />
        <LoadingState className="loading" />
      </div>
    )
  }

  if (fetchError) {
    return (
      <div id="content">
        <SEOHead title="Notifications" description="View your notifications" />
        <ErrorState message={fetchError} onRetry={() => fetchNotifications(page)} />
      </div>
    )
  }

  return (
    <div id="content">
      <SEOHead title="Notifications" description="View your notifications" />
      <div className="header_title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 className="titre_page">Notifications</h1>
        {notifications.length > 0 && unreadCount > 0 && (
          <button
            type="button"
            className="btn btn-small btn-noir"
            onClick={handleMarkAllAsRead}
            style={{ fontSize: '12px' }}
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          message="You don't have any notifications yet."
        />
      ) : (
        <div className="panier_contenu" style={{ marginTop: '1rem' }}>
          {notifications.map((n) => (
            <div
              key={n.id}
              style={{
                display: 'flex',
                gap: '12px',
                padding: '14px 16px',
                borderBottom: '1px solid #eee',
                background: n.read ? '#fff' : '#f0f7ff',
                alignItems: 'flex-start',
              }}
            >
              <div style={{ fontSize: '22px', lineHeight: '1', flexShrink: 0, width: '32px', textAlign: 'center' }}>
                {typeIcon(n.type, n.icon)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: n.read ? '400' : '600', fontSize: '14px' }}>
                  {n.title}
                </div>
                {n.message && (
                  <div style={{ fontSize: '13px', color: '#555', marginTop: '4px', lineHeight: '1.4' }}>
                    {n.message}
                  </div>
                )}
                <div style={{ fontSize: '12px', color: '#999', marginTop: '6px' }}>
                  {timeAgo(n.createdAt)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0, alignItems: 'center' }}>
                {!n.read && (
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() => handleMarkAsRead(n.id)}
                    style={{ fontSize: '11px', padding: '2px 8px' }}
                    aria-label="Mark as read"
                  >
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => handleDelete(n.id)}
                  style={{ fontSize: '11px', padding: '2px 8px', color: '#c00' }}
                  aria-label="Delete notification"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div style={{ marginTop: '1rem' }}>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  )
}

export default NotificationsPage
