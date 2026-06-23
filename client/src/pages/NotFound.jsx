import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>404</h1>
      <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '2rem' }}>Page not found</p>
      <Link to="/" style={{ color: '#c30040', textDecoration: 'underline' }}>Return to homepage</Link>
    </div>
  )
}

export default NotFound
