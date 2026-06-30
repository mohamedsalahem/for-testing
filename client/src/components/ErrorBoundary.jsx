import { Component } from 'react'
import { Link } from 'react-router-dom'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div id="parent">
          <div id="contentTop">
            <h1>Something went wrong</h1>
          </div>
          <div id="contenu">
            <div className="panier_contenu" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <div className="error">An unexpected error occurred. Please try refreshing the page.</div>
              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button onClick={() => window.location.reload()} className="btn btn-small btn-vert">
                  <i className="icon-valider"></i> Reload page
                </button>
                <Link to="/" className="btn btn-small btn-noir">
                  <i className="icon-flecheDroite"></i> Return to homepage
                </Link>
              </div>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
