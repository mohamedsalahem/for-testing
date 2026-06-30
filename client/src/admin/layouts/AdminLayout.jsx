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
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#f8fafc' }}>
        <Sidebar />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Topbar />
          <main style={{ flex: 1, overflow: 'auto', padding: 24 }}>
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
