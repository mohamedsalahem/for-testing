import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { verifyEmail } from '../api/verification'
import { SEOHead } from '../components/SEOHead'

function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [status, setStatus] = useState('loading') // loading | success | error
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setMessage('Invalid or missing verification token.')
      return
    }

    verifyEmail(token)
      .then(() => {
        setStatus('success')
        setMessage('Your email has been verified successfully.')
      })
      .catch((err) => {
        setStatus('error')
        setMessage(err.message || 'Email verification failed.')
      })
  }, [token])

  return (
    <>
      <SEOHead title="Verify Email" description="Verify your email address for Family Spirit." />
      <div id="contentTop">
        <h1>Email Verification</h1>
      </div>
      <div id="content">
        <div className="content_login">
          <div id="loginFormDiv" className="contentGLogin">
            <div className="h2overlay">Email Verification</div>
            <div className="loginContent">
              {status === 'loading' && (
                <div className="loading">Verifying your email...</div>
              )}
              {status === 'success' && (
                <div>
                  <p>{message}</p>
                </div>
              )}
              {status === 'error' && (
                <div>
                  <div className="registration_error">{message}</div>
                </div>
              )}
              <div className="passwdForget">
                <Link to="/login">Back to Sign in</Link>
              </div>
            </div>
            <div className="loginBottom"></div>
          </div>
        </div>
      </div>
    </>
  )
}

export default VerifyEmailPage
