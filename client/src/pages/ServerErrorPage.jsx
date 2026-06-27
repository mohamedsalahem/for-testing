import { Link } from 'react-router-dom'
import { SEOHead } from '../components/SEOHead'

function ServerErrorPage() {
  return (
    <>
    <SEOHead title="Server Error" description="An unexpected error occurred. Please try again." noindex />
    <div id="parent">
      <div id="contentTop">
        <h1>Server Error</h1>
      </div>
      <div id="contenu">
        <div className="panier_contenu" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div className="error">An unexpected error occurred. Please try again later.</div>
          <div style={{ marginTop: '1.5rem' }}>
            <Link to="/" className="btn btn-noir">Return to homepage</Link>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default ServerErrorPage
