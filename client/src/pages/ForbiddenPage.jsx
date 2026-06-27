import { Link } from 'react-router-dom'
import { SEOHead } from '../components/SEOHead'

function ForbiddenPage() {
  return (
    <>
    <SEOHead title="Access Denied" description="You do not have permission to access this page." noindex />
    <div id="parent">
      <div id="contentTop">
        <h1>Access Denied</h1>
      </div>
      <div id="contenu">
        <div className="panier_contenu" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div className="error">You do not have permission to view this page.</div>
          <div style={{ marginTop: '1.5rem' }}>
            <Link to="/" className="btn btn-noir">Return to homepage</Link>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default ForbiddenPage
