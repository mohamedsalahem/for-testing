import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminLogin } from '../api/auth'
import { useAdmin } from '../context/AdminContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAdmin()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await adminLogin(email, password)
      login(data.user)
      navigate('/admin')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Admin Login</h1>
        <p style={{ margin: '0 0 24px', color: '#94a3b8', fontSize: 14 }}>Enter your credentials to continue</p>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={styles.input} placeholder="admin@example.com" required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={styles.input} placeholder="Enter password" required />
          </div>
          <button type="submit" disabled={loading} style={{
            ...styles.btn,
            opacity: loading ? 0.6 : 1,
          }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  wrapper: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: '100vh', backgroundColor: '#f1f5f9',
  },
  card: {
    backgroundColor: '#fff', padding: 40, borderRadius: 12,
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)', width: 400, maxWidth: '90vw',
  },
  error: {
    backgroundColor: '#fef2f2', color: '#dc2626', padding: '10px 14px',
    borderRadius: 6, marginBottom: 16, fontSize: 13, border: '1px solid #fecaca',
  },
  field: { marginBottom: 16 },
  label: { display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600, color: '#374151' },
  input: {
    width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 6,
    fontSize: 14, boxSizing: 'border-box', outline: 'none',
  },
  btn: {
    width: '100%', padding: '11px 0', backgroundColor: '#2563eb', color: '#fff',
    border: 'none', borderRadius: 6, fontSize: 15, fontWeight: 600, cursor: 'pointer',
    marginTop: 8,
  },
}
