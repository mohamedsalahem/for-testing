import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../api/auth'
import { SEOHead } from '../components/SEOHead'

function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!token) { setError('Invalid or missing reset token.'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return }

    setLoading(true)
    try {
      await resetPassword(token, password)
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Failed to reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <SEOHead title="Reset Password" description="Reset your Family Spirit account password." />
      <div id="contentTop">
        <h1>Reset Password</h1>
      </div>
      <div id="content">
        <div className="content_login">
          <div id="loginFormDiv" className="contentGLogin">
            <div className="h2overlay">Reset Password</div>
            <div className="loginContent">
              {!success ? (
                <form name="resetPasswordForm" onSubmit={handleSubmit}>
                  <div id="login2">
                    <div className="line2">
                      <div className="label">New password</div>
                      <input
                        type="password"
                        name="password"
                        placeholder="New password"
                        className="inputGrey"
                        maxLength="128"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <div className="line2">
                      <div className="label">Confirm password</div>
                      <input
                        type="password"
                        name="confirm_password"
                        placeholder="Confirm password"
                        className="inputGrey"
                        maxLength="128"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  </div>
                  {error && <div className="registration_error" style={{ margin: '0.5em 0' }}>{error}</div>}
                  <div className="loginValid">
                    <button id="loginVal" type="submit" className="btn btn-small btn-vert" disabled={loading}>
                      <i className="icon-valider"></i> Reset password
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ padding: '1em 0' }}>
                  <p>Your password has been reset successfully.</p>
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

export default ResetPasswordPage
