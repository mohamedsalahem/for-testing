import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../context/AppContext'
import { loginUser } from '../api/auth'

function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!email) { setError('Please enter your email address.'); return }
    if (!password) { setError('Please enter your password.'); return }
    setLoading(true)
    try {
      const user = await loginUser({ email, password })
      dispatch({ type: 'SET_USER', payload: user })
      navigate('/account')
    } catch (err) {
      setError(err.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div id="contentTop">
        <h1>Sign In / Sign Up</h1>
      </div>
      <div id="content">
        <div className="content_login">
          <div id="loginFormDiv" className="contentGLogin">
            <div className="h2overlay">Login</div>
            <div className="loginContent">
              <form name="loginForm" onSubmit={handleSubmit}>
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
                  <div className="line2">
                    <div className="label">Password</div>
                    <input
                      type="password"
                      name="password"
                      placeholder="Password"
                      className="inputGrey"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                {error && <div className="registration_error" style={{ margin: '0.5em 0' }}>{error}</div>}
                <div className="loginValid">
                  <button id="loginVal" type="submit" className="btn btn-small btn-vert" disabled={loading}>
                    <i className="icon-valider"></i> Sign in
                  </button>
                </div>
              </form>
              <div className="passwdForget">
                <Link to="/password_forgotten">Forgot your password? Click here</Link>
              </div>
            </div>
            <div className="loginBottom"></div>
          </div>

          <div className="contentDLogin" id="newAccountForm">
            <div className="h2overlay">Registration</div>
            <div className="loginContent">
              <div id="creaCompte2">
                <div className="line" style={{ marginBottom: '1em' }}>
                  <div className="label">Email address</div>
                  <input type="email" className="inputGrey" placeholder="Email address" />
                </div>
                <div className="loginValid">
                  <Link to="/register" className="btn btn-small btn-noir">
                    <i className="icon-flecheDroite"></i> Continue
                  </Link>
                </div>
              </div>
            </div>
            <div className="loginBottom"></div>
          </div>

          <div className="secureLoginWithThirdParty">
            <div className="h2overlay" style={{ textAlign: 'center', margin: '1em 0 0 0' }}>
              Log in or create an account with:
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', textAlign: 'center', gap: '0.5em' }}>
              <a href="#" className="google-btn" id="google_connect">
                <img src="/images/btn_google_signin_dark_normal_web.png" alt="Sign in with Google" />
              </a>
            </div>
          </div>

          <div className="loginBottom"></div>
        </div>
      </div>
    </>
  )
}

export default LoginPage
