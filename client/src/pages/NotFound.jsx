import { Link } from 'react-router-dom'
import { SEOHead } from '../components/SEOHead'

function NotFound() {
  return (
    <>
    <SEOHead title="Page Not Found" description="The page you are looking for could not be found." noindex />
    <div id="parent">
      <div id="contentTop">
        <h1>Page Not Found</h1>
      </div>
      <div id="contenu">
        <div className="panier_contenu" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div className="error">The page you are looking for could not be found.</div>
          <div style={{ marginTop: '1.5rem' }}>
            <Link to="/" className="btn btn-noir">Return to homepage</Link>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default NotFound
