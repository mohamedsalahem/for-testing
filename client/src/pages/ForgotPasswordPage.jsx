import { useState } from 'react'
import { Link } from 'react-router-dom'
import { requestPasswordReset } from '../api/auth'

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!email) { setError('Please enter your email address.'); return }
    setLoading(true)
    try {
      await requestPasswordReset(email)
      setSent(true)
    } catch (err) {
      setError(err.message || 'Failed to send reset email.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div id="contentTop">
        <h1>Forgot Password</h1>
      </div>
      <div id="content">
        <div className="content_login">
          <div id="loginFormDiv" className="contentGLogin">
            <div className="h2overlay">Forgot Password</div>
            <div className="loginContent">
              {!sent ? (
                <form name="forgotPasswordForm" onSubmit={handleSubmit}>
                  <div id="login2">
                    <div className="line1">
                      <div className="label">Email address</div>
                      <input
                        type="email"
                        name="email_address"
                        id="loginForm_emailAddress"
                        placeholder="Email address"
                        className="inputGrey"
                        maxLength="128"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>
                  {error && <div className="registration_error" style={{ margin: '0.5em 0' }}>{error}</div>}
                  <div className="loginValid">
                    <button id="loginVal" type="submit" className="btn btn-small btn-vert" disabled={loading}>
                      <i className="icon-valider"></i> Send reset link
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ padding: '1em 0' }}>
                  <p>If an account exists with this email address, you will receive a password reset link shortly.</p>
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

export default ForgotPasswordPage
