import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { loginUser, googleLogin } from '../api/auth'
import { getCart } from '../api/cart'
import { addToWishlist } from '../api/wishlist'
import { SEOHead } from '../components/SEOHead'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

function LoginPage() {
  const { wishlist } = useApp()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirectTo = searchParams.get('redirect') || '/account'
  const googleBtnRef = useRef(null)
  const initialized = useRef(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (error) {
      const input = document.getElementById('loginForm_emailAddress')
      if (input) input.focus()
    }
  }, [error])
  const [googleLoading, setGoogleLoading] = useState(false)

  async function onSuccess(data) {
    localStorage.setItem('token', data.token)
    if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken)
    localStorage.setItem('user', JSON.stringify(data.user))
    dispatch({ type: 'SET_TOKEN', payload: data.token })
    dispatch({ type: 'SET_USER', payload: data.user })
    try {
      const cartData = await getCart()
      const merged = (cartData.CartItem || []).map(item => ({
        id: item.id,
        productId: item.productId,
        name: item.productName,
        brandName: item.brandName,
        price: item.unitPrice,
        image: item.productImage,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      }))
      dispatch({ type: 'SET_CART', payload: merged })
      localStorage.setItem('cart', JSON.stringify(merged))
    } catch {}
    try {
      for (const item of wishlist) {
        await addToWishlist(item.id)
      }
      dispatch({ type: 'SET_WISHLIST', payload: [] })
    } catch {}
    navigate(redirectTo, { replace: true })
  }

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || initialized.current) return
    initialized.current = true

    function handleCredentialResponse(response) {
      if (!response.credential) {
        setError('Google sign-in failed')
        setGoogleLoading(false)
        return
      }
      setGoogleLoading(true)
      setError('')
      googleLogin(response.credential)
        .then(onSuccess)
        .catch((err) => {
          setError(err.message || 'Google login failed')
          setGoogleLoading(false)
        })
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
          cancel_on_tap_outside: false,
        })
      }
    }
    document.head.appendChild(script)

    return () => {
      const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]')
      if (existing) existing.remove()
      initialized.current = false
    }
  }, [])

  function handleGoogleClick(e) {
    e.preventDefault()
    if (!GOOGLE_CLIENT_ID) {
      setError('Google sign-in is not configured')
      return
    }
    if (window.google?.accounts?.id) {
      setError('')
      window.google.accounts.id.prompt()
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!email) { setError('Please enter your email address.'); return }
    if (!password) { setError('Please enter your password.'); return }
    setLoading(true)
    try {
      const data = await loginUser({ email, password })
      onSuccess(data)
    } catch (err) {
      if (err.message?.includes('Network') || err.message?.includes('Failed to fetch')) {
        setError('Unable to connect. Please check your internet connection and try again.')
      } else if (err.status === 401 || err.message?.includes('Invalid') || err.message?.includes('incorrect')) {
        setError('Invalid email or password.')
      } else if (err.status === 429) {
        setError('Too many attempts. Please wait a moment before trying again.')
      } else {
        setError(err.message || 'An error occurred. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <SEOHead title="Sign In" description="Sign in to your Family Spirit account." />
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
                    <label className="label" htmlFor="loginForm_emailAddress">Email address</label>
                    <input
                      type="email"
                      name="email_address"
                      id="loginForm_emailAddress"
                      placeholder="Email address"
                      className="inputGrey"
                      maxLength="128"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-required="true"
                      aria-invalid={error && error.includes('email') ? 'true' : undefined}
                      aria-describedby={error && error.includes('email') ? 'login-error' : undefined}
                    />
                  </div>
                  <div className="line2">
                    <label className="label" htmlFor="loginForm_password">Password</label>
                    <input
                      type="password"
                      name="password"
                      id="loginForm_password"
                      placeholder="Password"
                      className="inputGrey"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      aria-required="true"
                      aria-invalid={error && error.includes('password') ? 'true' : undefined}
                      aria-describedby={error && error.includes('password') ? 'login-error' : undefined}
                    />
                  </div>
                </div>
                {error && <div id="login-error" className="registration_error" style={{ margin: '0.5em 0' }} role="alert">{error}</div>}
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
                  <label className="label" htmlFor="regForm_emailAddress">Email address</label>
                  <input type="email" id="regForm_emailAddress" className="inputGrey" placeholder="Email address" />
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

          {GOOGLE_CLIENT_ID && (
          <div className="secureLoginWithThirdParty">
            <div className="h2overlay" style={{ textAlign: 'center', margin: '1em 0 0 0' }}>
              Log in or create an account with:
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', textAlign: 'center', gap: '0.5em' }}>
              <a href="#" className="google-btn" id="google_connect" ref={googleBtnRef} onClick={handleGoogleClick}>
                <img src="/images/btn_google_signin_dark_normal_web.png" alt="Sign in with Google" />
              </a>
            </div>
            {googleLoading && <div style={{ textAlign: 'center', marginTop: '0.5em', color: '#888' }}>Signing in with Google...</div>}
          </div>
          )}

          <div className="loginBottom"></div>
        </div>
      </div>
    </>
  )
}

export default LoginPage
