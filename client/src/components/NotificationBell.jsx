import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { getNotifications, markAsRead, markAllAsRead, getUnreadCount } from '../api/notifications'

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

function NotificationBell() {
  const { user, notificationUnreadCount, refreshNotificationCount } = useApp()
  const dispatch = useAppDispatch()
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [hover, setHover] = useState(false)
  const bellRef = useRef(null)
  const dropdownRef = useRef(null)

  const fetchRecent = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await getNotifications({ page: 1, limit: 5 })
      setNotifications(data.notifications || [])
    } catch {
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!open) return
    fetchRecent()
  }, [open, fetchRecent])

  useEffect(() => {
    function handleClickOutside(e) {
      if (
        bellRef.current &&
        !bellRef.current.contains(e.target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false)
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleEscape)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  async function handleMarkAsRead(id) {
    try {
      await markAsRead(id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      )
      const data = await getUnreadCount()
      dispatch({ type: 'SET_NOTIFICATION_COUNT', payload: data.unreadCount })
    } catch {}
  }

  if (!user) return null

  return (
    <div className="headerOption" ref={bellRef}>
      <button
        type="button"
        className="notificationBell"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        aria-label={`Notifications${notificationUnreadCount > 0 ? ` (${notificationUnreadCount} unread)` : ''}`}
        aria-expanded={open}
        aria-controls="notificationDropdown"
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '0',
          color: 'inherit',
          font: 'inherit',
          textAlign: 'center',
        }}
      >
        <div style={{ position: 'relative' }}>
          <i className="icon-bell" aria-hidden="true" style={{
            fontSize: '30px',
            display: 'block',
            color: hover ? '#c30040' : (notificationUnreadCount > 0 ? '#000' : '#888'),
          }}></i>
          {notificationUnreadCount > 0 && (
            <span
              className="notificationBadge"
              style={{
                position: 'absolute',
                top: '-6px',
                right: '-10px',
                background: '#e74c3c',
                color: '#fff',
                fontSize: '10px',
                fontWeight: '700',
                minWidth: '16px',
                height: '16px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: '1',
                padding: '0 4px',
              }}
            >
              {notificationUnreadCount > 99 ? '99+' : notificationUnreadCount}
            </span>
          )}
        </div>
        <span style={{ display: 'block', fontSize: '0.75em', textTransform: 'uppercase', lineHeight: 1.2, marginTop: '2px', color: hover ? '#c30040' : '#888' }}>Notifications</span>
      </button>
      {open && (
        <div
          id="notificationDropdown"
          ref={dropdownRef}
          role="menu"
          aria-label="Notifications"
          style={{
            position: 'absolute',
            top: '100%',
            right: '0',
            width: '340px',
            background: '#fff',
            border: '1px solid #ddd',
            borderRadius: '4px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: '1000',
            maxHeight: '420px',
            overflowY: 'auto',
          }}
        >
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #eee', fontWeight: '600', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Notifications</span>
            {notificationUnreadCount > 0 && (
              <button
                type="button"
                className="btn btn-small"
                onClick={async () => {
                  try {
                    await markAllAsRead()
                    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                    dispatch({ type: 'SET_NOTIFICATION_COUNT', payload: 0 })
                  } catch {}
                }}
                style={{ fontSize: '12px' }}
              >
                Mark all read
              </button>
            )}
          </div>
          <div>
            {loading ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#999', fontSize: '13px' }}>
                Loading...
              </div>
            ) : notifications.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#999', fontSize: '13px' }}>
                No notifications
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  role="menuitem"
                  tabIndex={0}
                  style={{
                    padding: '10px 16px',
                    borderBottom: '1px solid #f5f5f5',
                    cursor: 'pointer',
                    background: n.read ? '#fff' : '#f0f7ff',
                    transition: 'background 0.15s',
                  }}
                  onMouseDown={() => {
                    if (n.link) {
                      if (!n.read) handleMarkAsRead(n.id)
                      setOpen(false)
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      if (n.link) {
                        if (!n.read) handleMarkAsRead(n.id)
                        setOpen(false)
                      }
                    }
                  }}
                >
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flexShrink: 0, width: '28px', textAlign: 'center', fontSize: '18px', lineHeight: '28px' }}>
                      {n.icon === 'shopping-cart' && <span role="img" aria-label="order">🛒</span>}
                      {n.icon === 'package' && <span role="img" aria-label="package">📦</span>}
                      {n.icon === 'user' && <span role="img" aria-label="account">👤</span>}
                      {n.icon === 'check-circle' && <span role="img" aria-label="approved">✅</span>}
                      {n.icon === 'x-circle' && <span role="img" aria-label="rejected">❌</span>}
                      {n.icon === 'gift' && <span role="img" aria-label="gift">🎁</span>}
                      {n.icon === 'tag' && <span role="img" aria-label="coupon">🏷️</span>}
                      {n.icon === 'bell' && <span role="img" aria-label="announcement">🔔</span>}
                      {!n.icon && <span role="img" aria-label="notification">🔔</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: n.read ? '400' : '600', fontSize: '13px', lineHeight: '1.3' }}>
                        {n.title}
                      </div>
                      {n.message && (
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '2px', lineHeight: '1.3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {n.message}
                        </div>
                      )}
                      <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                        {timeAgo(n.createdAt)}
                      </div>
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMarkAsRead(n.id)
                        }}
                        style={{
                          flexShrink: 0,
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '11px',
                          color: '#999',
                          padding: '0 4px',
                        }}
                        aria-label="Mark as read"
                      >
                        ✓
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            style={{
              display: 'block',
              padding: '10px 16px',
              textAlign: 'center',
              borderTop: '1px solid #eee',
              fontSize: '13px',
              fontWeight: '600',
              color: '#333',
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f9f9f9' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
