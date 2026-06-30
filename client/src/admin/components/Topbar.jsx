import { useAdmin } from '../context/AdminContext'

export default function Topbar({ title }) {
  const { logout } = useAdmin()
  return (
    <div style={styles.topbar}>
      <h1 style={styles.title}>{title || 'Dashboard'}</h1>
      <button onClick={logout} style={styles.logoutBtn}>Logout</button>
    </div>
  )
}

const styles = {
  topbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 24px',
    backgroundColor: '#fff',
    borderBottom: '1px solid #e2e8f0',
  },
  title: {
    margin: 0,
    fontSize: 20,
    fontWeight: 600,
    color: '#1e293b',
  },
  logoutBtn: {
    padding: '8px 16px',
    backgroundColor: '#ef4444',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
  },
}
