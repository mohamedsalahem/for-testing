import { useState } from 'react'
import { Link } from 'react-router-dom'
import { requestPasswordReset, verifySecurityAnswer, resetPassword } from '../api/auth'
import { SEOHead } from '../components/SEOHead'

function ForgotPasswordPage() {
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [securityQuestion, setSecurityQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleEmailSubmit(e) {
    e.preventDefault()
    setError('')
    if (!email) { setError('Please enter your email address.'); return }
    setLoading(true)
    try {
      const result = await requestPasswordReset(email)
      if (result.hasSecurityQuestion) {
        setSecurityQuestion(result.securityQuestion)
        setStep('question')
      } else {
        setStep('noQuestion')
      }
    } catch (err) {
      setError(err.message || 'Failed to process request.')
    } finally {
      setLoading(false)
    }
  }

  async function handleAnswerSubmit(e) {
    e.preventDefault()
    setError('')
    if (!answer) { setError('Please enter your answer.'); return }
    setLoading(true)
    try {
      const result = await verifySecurityAnswer(email, answer)
      setToken(result.token)
      setStep('reset')
    } catch (err) {
      setError(err.message || 'Incorrect answer.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResetSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return }
    setLoading(true)
    try {
      await resetPassword(token, password)
      setStep('done')
    } catch (err) {
      setError(err.message || 'Failed to reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <SEOHead title="Forgot Password" description="Reset your Family Spirit account password." />
      <div id="contentTop">
        <h1>Forgot Password</h1>
      </div>
      <div id="content">
        <div className="content_login">
          <div id="loginFormDiv" className="contentGLogin">
            <div className="h2overlay">Forgot Password</div>
            <div className="loginContent">
              {step === 'email' && (
                <form name="forgotPasswordForm" onSubmit={handleEmailSubmit}>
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
                      <i className="icon-valider"></i> {loading ? 'Checking...' : 'Continue'}
                    </button>
                  </div>
                </form>
              )}

              {step === 'question' && (
                <form name="securityQuestionForm" onSubmit={handleAnswerSubmit}>
                  <div id="login2">
                    <div className="line1">
                      <div className="label">Security Question</div>
                      <p style={{ margin: '0.5em 0', fontWeight: 'bold' }}>{securityQuestion}</p>
                    </div>
                    <div className="line1">
                      <div className="label">Your answer</div>
                      <input
                        type="text"
                        name="security_answer"
                        className="inputGrey"
                        placeholder="Your answer"
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        autoComplete="off"
                      />
                    </div>
                  </div>
                  {error && <div className="registration_error" style={{ margin: '0.5em 0' }}>{error}</div>}
                  <div className="loginValid">
                    <button type="submit" className="btn btn-small btn-vert" disabled={loading}>
                      <i className="icon-valider"></i> {loading ? 'Verifying...' : 'Verify answer'}
                    </button>
                  </div>
                </form>
              )}

              {step === 'reset' && (
                <form name="resetPasswordForm" onSubmit={handleResetSubmit}>
                  <div id="login2">
                    <div className="line1">
                      <div className="label">New password</div>
                      <input
                        type="password"
                        name="password"
                        className="inputGrey"
                        placeholder="New password"
                        minLength="8"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <div className="line1">
                      <div className="label">Confirm new password</div>
                      <input
                        type="password"
                        name="confirm_password"
                        className="inputGrey"
                        placeholder="Confirm new password"
                        minLength="8"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  </div>
                  {error && <div className="registration_error" style={{ margin: '0.5em 0' }}>{error}</div>}
                  <div className="loginValid">
                    <button type="submit" className="btn btn-small btn-vert" disabled={loading}>
                      <i className="icon-valider"></i> {loading ? 'Resetting...' : 'Reset password'}
                    </button>
                  </div>
                </form>
              )}

              {step === 'noQuestion' && (
                <div style={{ padding: '1em 0' }}>
                  <p>No security question is configured for this account. Please contact support for assistance.</p>
                </div>
              )}

              {step === 'done' && (
                <div style={{ padding: '1em 0' }}>
                  <p>Your password has been reset successfully.</p>
                  <div className="loginValid" style={{ marginTop: '1em' }}>
                    <Link to="/login" className="btn btn-small btn-vert">
                      <i className="icon-valider"></i> Sign in
                    </Link>
                  </div>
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
