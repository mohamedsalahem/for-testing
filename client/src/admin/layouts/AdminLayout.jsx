import { Navigate, useLocation } from 'react-router-dom'
import { useAdmin } from '../context/AdminContext'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { ToastProvider } from '../components/Toast'

export default function AdminLayout({ children }) {
  const { isAuthenticated, loading } = useAdmin()
  const location = useLocation()

  if (loading) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#6b7280' }}>Loading...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  return (
    <ToastProvider>
      <a href="#admin-main" className="skip-link" style={{ position: 'absolute', left: '-9999px', top: 0, zIndex: 9999, padding: '1em', background: '#000', color: '#fff', textDecoration: 'none' }} onFocus={(e) => { e.target.style.left = '0'; e.target.style.position = 'fixed' }} onBlur={(e) => { e.target.style.left = '-9999px'; e.target.style.position = 'absolute' }}>Skip to admin content</a>
      <div className="admin-layout" style={{ display: 'flex', height: '100vh', backgroundColor: '#f8fafc' }}>
        <div className="admin-sidebar"><Sidebar /></div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          <Topbar />
          <main id="admin-main" className="admin-main" style={{ flex: 1, overflow: 'auto', padding: 24 }}>
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
