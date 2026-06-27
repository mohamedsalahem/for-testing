import { useState, useMemo, useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { registerUser, googleLogin } from '../api/auth'
import { getCart } from '../api/cart'
import { addToWishlist } from '../api/wishlist'
import { SEOHead } from '../components/SEOHead'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

const SECURITY_QUESTIONS = [
  'What was the name of your first pet?',
  'What city were you born in?',
  'What was your childhood nickname?',
  'What was the name of your elementary school?',
  'What is your favorite movie?',
  'What was the make and model of your first car?',
  'What is the name of your favorite book?',
  "What was your mother's maiden name?",
]

const COUNTRIES = [
  { value: '', label: 'Select your country' },
  { value: '223', label: 'United States' },
  { value: '38', label: 'Canada' },
  { value: '73', label: 'France' },
  { value: '101', label: 'United Kingdom' },
  { value: '82', label: 'Germany' },
  { value: '83', label: 'Italy' },
  { value: '68', label: 'Spain' },
  { value: '13', label: 'Australia' },
]

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California',
  'Colorado', 'Connecticut', 'Delaware', 'District of Columbia',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana',
  'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
  'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri',
  'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey',
  'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
  'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina',
  'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia',
  'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
]

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const YEARS = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i)

function getPasswordStrength(pw) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[a-z]/.test(pw)) score++
  if (/[A-Z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^a-zA-Z0-9]/.test(pw)) score++
  return score
}

function PasswordStrength({ password }) {
  const strength = useMemo(() => getPasswordStrength(password), [password])
  const pct = (strength / 5) * 100
  const color = strength <= 1 ? '#e74c3c' : strength <= 2 ? '#e67e22' : strength <= 3 ? '#f1c40f' : strength <= 4 ? '#2ecc71' : '#27ae60'
  return (
    <div id="password_strength" className="m-pw" style={{ display: password ? 'block' : 'none' }}>
      <i className="icon-flecheHaut pw-indic"></i>
      <i>Password strength</i>
      <div className="wrap-pw">
        <div id="password_strength_indic" style={{ width: `${pct}%`, backgroundColor: color }}></div>
      </div>
      <div className="password_indications">
        Our advice:
        <ul>
          <li>Use at least 8 characters</li>
          <li>Use at least 1 capital letter</li>
          <li>Use at least 1 lowercase letter</li>
          <li>Add at least one number or symbol (! @ # $ % ^ &amp; *)</li>
        </ul>
      </div>
    </div>
  )
}

function RegisterPage() {
  const { wishlist } = useApp()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirectTo = searchParams.get('redirect') || '/account'
  const initialized = useRef(false)

  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [surname, setSurname] = useState('')
  const [firstname, setFirstname] = useState('')
  const [day, setDay] = useState('')
  const [month, setMonth] = useState('')
  const [year, setYear] = useState('')
  const [gender, setGender] = useState('')
  const [telephone, setTelephone] = useState('')
  const [address1, setAddress1] = useState('')
  const [address2, setAddress2] = useState('')
  const [postcode, setPostcode] = useState('')
  const [country, setCountry] = useState('')
  const [state, setState] = useState('')
  const [sponsorEmail, setSponsorEmail] = useState('')
  const [newsletter, setNewsletter] = useState(false)
  const [survey, setSurvey] = useState(false)
  const [securityQuestion, setSecurityQuestion] = useState('')
  const [securityAnswer, setSecurityAnswer] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function validateEmail() {
    if (!email || email.length < 6) {
      setEmailError('Your email address must contain at least 6 characters.')
      return false
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('There may be an error with the email address.')
      return false
    }
    setEmailError('')
    return true
  }

  function handleEmailNext() {
    if (!validateEmail()) return
    setStep('form')
  }

  function validatePassword() {
    if (password.length < 8) return 'Your password must contain at least 8 characters.'
    if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.'
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.'
    if (!/\d/.test(password) && !/[^a-zA-Z0-9]/.test(password)) return 'Password must contain at least one number or special character.'
    return ''
  }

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
        return
      }
      setError('')
      googleLogin(response.credential)
        .then(onSuccess)
        .catch((err) => { setError(err.message || 'Google login failed') })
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

    const pwErr = validatePassword()
    if (pwErr) { setError(pwErr); return }
    if (password !== confirmPassword) { setError('The confirmation password must be the same as your password.'); return }
    if (!surname || surname.length < 2) { setError('Your surname must contain at least 2 characters.'); return }
    if (!firstname || firstname.length < 2) { setError('Your first name must contain at least 2 characters.'); return }
    if (!day || !month || !year) { setError('Please select your date of birth.'); return }
    if (!gender) { setError('Please select your gender.'); return }
    if (!telephone || telephone.length < 3) { setError('Your phone number must contain at least 3 characters.'); return }
    if (!address1 || address1.length < 5) { setError('Your address must contain at least 5 characters.'); return }
    if (!country) { setError('Please select a country from the drop-down list.'); return }
    if (!securityQuestion) { setError('Please select a security question.'); return }
    if (!securityAnswer || securityAnswer.length < 2) { setError('Please provide a security answer (min 2 characters).'); return }

    setLoading(true)
    try {
      const data = await registerUser({
        email, password, surname, firstname,
        day, month, year, gender, telephone,
        address1, address2, postcode, country, state,
        sponsorEmail, newsletter, survey,
        securityQuestion, securityAnswer,
      })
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
    } catch (err) {
      if (err.message?.includes('Network') || err.message?.includes('Failed to fetch')) {
        setError('Unable to connect. Please check your internet connection and try again.')
      } else if (err.status === 409 || err.message?.includes('already used') || err.message?.includes('already exists')) {
        setError('This email address is already registered.')
      } else if (err.status === 429) {
        setError('Too many attempts. Please wait a moment before trying again.')
      } else {
        setError(err.message || 'Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <SEOHead title="Create Account" description="Create a Family Spirit account for faster checkout and exclusive offers." />
      <div id="contentTop">
        <h1>Registration</h1>
      </div>
      <div id="content">
        <div className="content_login">
          <div className="contentDLogin" id="newAccountForm">
            <div className="h2overlay">Registration</div>
            <div className="loginContent">
              <form name="create_account" onSubmit={handleSubmit}>
                <div id="creaCompte2">
                  <div className="line">
                    <div className="label">Email address</div>
                    <input
                      type="email"
                      name="email_address_create_account"
                      className="inputGrey"
                      id="emailSecureLogin"
                      placeholder="Email address"
                      maxLength="128"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setEmailError('') }}
                      onBlur={validateEmail}
                      disabled={step === 'form'}
                    />
                    <img src="/images/bluePoint.png" alt="" id="emailStateImage" className="bluePoint" style={{ visibility: email ? 'visible' : 'hidden' }} />
                    {emailError && <div className="registration_error">{emailError}</div>}
                  </div>

                  {step === 'email' && (
                    <div id="creaCompteBegining" style={{ margin: 0 }}>
                      <div className="loginValid">
                        <button type="button" className="btn btn-small btn-noir" id="button_continue1" onClick={handleEmailNext}>
                          <i className="icon-flecheDroite"></i> Continue
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 'form' && (
                    <div id="creaCompteSuite">
                      <div className="line">
                        <div className="label">Confirm email address</div>
                        <input
                          type="email"
                          name="email_address_confirm"
                          placeholder="Confirm email address"
                          id="confirmEmail"
                          className="inputGrey"
                          maxLength="128"
                          autoComplete="email"
                          value={confirmEmail}
                          onChange={(e) => setConfirmEmail(e.target.value)}
                        />
                        <img src="/images/bluePoint.png" alt="" id="confirmEmailStateImage" className="bluePoint" style={{ visibility: confirmEmail ? 'visible' : 'hidden' }} />
                      </div>

                      <div className="line">
                        <div className="label">Password</div>
                        <input
                          type="password"
                          name="password_create_account"
                          placeholder="Password"
                          className="inputGrey"
                          id="password1SecureLogin"
                          maxLength="128"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                        <img src="/images/bluePoint.png" alt="" id="password1StateImage" className="bluePoint" style={{ visibility: password ? 'visible' : 'hidden' }} />
                      </div>

                      <PasswordStrength password={password} />

                      <div className="line">
                        <div className="label">Confirm password</div>
                        <input
                          type="password"
                          name="confirmation"
                          placeholder="Confirm password"
                          className="inputGrey"
                          id="password2SecureLogin"
                          maxLength="128"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        <img src="/images/bluePoint.png" alt="" id="password2StateImage" className="bluePoint" style={{ visibility: confirmPassword ? 'visible' : 'hidden' }} />
                        {confirmPassword && password !== confirmPassword && (
                          <div className="registration_error">The confirmation password must be the same as your password.</div>
                        )}
                      </div>

                      <div className="line">
                        <div className="label">Surname</div>
                        <input
                          type="text"
                          name="lastname"
                          className="inputGrey"
                          id="lastnameSecureLogin"
                          maxLength="35"
                          autoComplete="family-name"
                          placeholder="Surname"
                          value={surname}
                          onChange={(e) => setSurname(e.target.value)}
                        />
                        <img src="/images/bluePoint.png" alt="" id="lastnameStateImage" className="bluePoint" style={{ visibility: surname ? 'visible' : 'hidden' }} />
                      </div>

                      <div className="line">
                        <div className="label">First name</div>
                        <input
                          type="text"
                          name="firstname"
                          className="inputGrey"
                          id="firstnameSecureLogin"
                          maxLength="35"
                          autoComplete="given-name"
                          placeholder="First name"
                          value={firstname}
                          onChange={(e) => setFirstname(e.target.value)}
                        />
                        <img src="/images/bluePoint.png" alt="" id="firstnameStateImage" className="bluePoint" style={{ visibility: firstname ? 'visible' : 'hidden' }} />
                      </div>

                      <div className="line">
                        <div className="label_dob">Date of birth</div>
                        <div style={{ position: 'relative', width: '60%', display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                          <select name="day" id="daySecureLogin" className="shortSelectCompte" value={day} onChange={(e) => setDay(e.target.value)}>
                            <option value="">--</option>
                            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                          </select>
                          <span className="slash"> / </span>
                          <select name="month" id="monthSecureLogin" className="shortSelectCompte" value={month} onChange={(e) => setMonth(e.target.value)}>
                            <option value="">--</option>
                            {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                          </select>
                          <span className="slash"> / </span>
                          <select name="year" id="yearSecureLogin" className="shortSelectCompte" value={year} onChange={(e) => setYear(e.target.value)}>
                            <option value="">--</option>
                            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                          </select>
                          <img src="/images/bluePoint.png" alt="" id="dobStateImage" className="bluePoint" style={{ visibility: day && month && year ? 'visible' : 'hidden' }} />
                        </div>
                      </div>

                      <div className="line">
                        <div className="label_dob">Gender</div>
                        <div className="ct_gender">
                          <div>
                            <span className="genderForm">Men</span>&nbsp;
                            <label className="toggle">
                              <input type="radio" name="gender" value="m" checked={gender === 'm'} onChange={() => setGender('m')} />
                              <span className="slider round"></span>
                            </label>
                          </div>
                          <div>
                            <span className="genderForm">Women</span>&nbsp;
                            <label className="toggle">
                              <input type="radio" name="gender" value="f" checked={gender === 'f'} onChange={() => setGender('f')} />
                              <span className="slider round"></span>
                            </label>
                          </div>
                        </div>
                        <img src="/images/bluePoint.png" alt="" id="genderStateImage" className="bluePoint" style={{ visibility: gender ? 'visible' : 'hidden' }} />
                      </div>

                      <div className="line">
                        <div className="label">Telephone</div>
                        <input
                          type="tel"
                          name="telephone"
                          className="inputGrey"
                          id="phoneSecureLogin"
                          maxLength="35"
                          autoComplete="tel"
                          placeholder="Telephone"
                          value={telephone}
                          onChange={(e) => setTelephone(e.target.value)}
                        />
                        <img src="/images/bluePoint.png" alt="" id="phoneStateImage" className="bluePoint" style={{ visibility: telephone ? 'visible' : 'hidden' }} />
                      </div>

                      <div className="line">
                        <div className="label">Address 1</div>
                        <input
                          type="text"
                          name="street_address"
                          className="inputGrey"
                          id="adressSecureLogin"
                          maxLength="30"
                          autoComplete="address-line1"
                          placeholder="Address 1"
                          value={address1}
                          onChange={(e) => setAddress1(e.target.value)}
                        />
                        <img src="/images/bluePoint.png" alt="" id="adressStateImage" className="bluePoint" style={{ visibility: address1 ? 'visible' : 'hidden' }} />
                      </div>

                      <div className="line">
                        <div className="label">Address 2 <span className="inputRequirement">Optional</span></div>
                        <input
                          type="text"
                          name="suburb"
                          className="inputGrey"
                          id="suburbSecureLogin"
                          maxLength="30"
                          autoComplete="address-line2"
                          placeholder="Address 2"
                          value={address2}
                          onChange={(e) => setAddress2(e.target.value)}
                        />
                      </div>

                      <div className="line">
                        <div className="label">Postcode</div>
                        <input
                          type="text"
                          name="postcode"
                          className="inputGrey"
                          id="postcodeSecureLogin"
                          maxLength="15"
                          autoComplete="postal-code"
                          placeholder="Postcode"
                          value={postcode}
                          onChange={(e) => setPostcode(e.target.value)}
                        />
                        <img src="/images/bluePoint.png" alt="" id="postcodeStateImage" className="bluePoint" style={{ visibility: 'hidden' }} />
                      </div>

                      <div className="line">
                        <div className="label">Country</div>
                        <select name="country" id="countrySecureLogin" className="inputGrey" autoComplete="country-name" value={country} onChange={(e) => { setCountry(e.target.value); setState('') }}>
                          {COUNTRIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                        </select>
                        <img src="/images/bluePoint.png" alt="" id="countryStateImage" className="bluePoint" style={{ visibility: country ? 'visible' : 'hidden' }} />
                      </div>

                      {country === '223' && (
                        <div className="line">
                          <div className="label">State</div>
                          <select className="inputGrey" autoComplete="region" value={state} onChange={(e) => setState(e.target.value)}>
                            <option disabled value="">Select a region</option>
                            {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <input type="hidden" name="province" value={state} id="provinceSecureLogin" />
                          <img src="/images/bluePoint.png" alt="" id="provinceStateImage" className="bluePoint" style={{ visibility: state ? 'visible' : 'hidden' }} />
                        </div>
                      )}

                      <div className="line">
                        <div className="label">Your sponsor's email address <span className="inputRequirement">Optional</span></div>
                        <input
                          type="email"
                          name="email_parrain"
                          className="inputGrey"
                          maxLength="128"
                          autoComplete="off"
                          placeholder="Your sponsor's email address"
                          value={sponsorEmail}
                          onChange={(e) => setSponsorEmail(e.target.value)}
                        />
                      </div>

                      <div className="line2">
                        <label>
                          <input type="checkbox" name="optin" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} />
                          <span>Check the box to receive special offers &amp; promotions</span>
                          <span className="inputRequirement">Optional</span>
                        </label>
                      </div>

                      <div className="line">
                        <div className="label">Security question</div>
                        <select
                          name="securityQuestion"
                          className="inputGrey"
                          value={securityQuestion}
                          onChange={(e) => setSecurityQuestion(e.target.value)}
                        >
                          <option value="">Select a question</option>
                          {SECURITY_QUESTIONS.map((q) => <option key={q} value={q}>{q}</option>)}
                        </select>
                        <img src="/images/bluePoint.png" alt="" className="bluePoint" style={{ visibility: securityQuestion ? 'visible' : 'hidden' }} />
                      </div>

                      <div className="line">
                        <div className="label">Your answer</div>
                        <input
                          type="text"
                          name="securityAnswer"
                          className="inputGrey"
                          placeholder="Your answer"
                          value={securityAnswer}
                          onChange={(e) => setSecurityAnswer(e.target.value)}
                          autoComplete="off"
                        />
                        <img src="/images/bluePoint.png" alt="" className="bluePoint" style={{ visibility: securityAnswer ? 'visible' : 'hidden' }} />
                      </div>

                      <div className="line2">
                        <label>
                          <input type="checkbox" name="panel" checked={survey} onChange={(e) => setSurvey(e.target.checked)} />
                          <span>I would like to fill in surveys for a chance to win a $100 voucher</span>
                          <span className="inputRequirement">Optional</span>
                        </label>
                      </div>

                      <div className="line">
                        <img src="/images/arrowRight_grey.gif" alt="" />
                        <Link className="bleu" to="/data-protection">Data Protection Policy</Link>
                      </div>
                    </div>
                  )}
                </div>

                {error && <div className="registration_error" style={{ margin: '0.5em 0' }}>{error}</div>}

                {step === 'form' && (
                  <div className="loginValid">
                    <button type="submit" className="btn btn-small btn-noir" id="button_continue2" disabled={loading}>
                      <i className="icon-flecheDroite"></i> Continue
                    </button>
                  </div>
                )}

                <div className="loginOffersInfo">By signing up, you can benefit from all of our exclusive offers.</div>
                <div className="loginOffersInfo loginCharteLink">
                  <Link to="/data_protection">Confidentiality Agreement</Link>
                </div>
              </form>
            </div>
            <div className="loginBottom"></div>
          </div>

          {GOOGLE_CLIENT_ID && (
          <div className="secureLoginWithThirdParty">
            <div className="h2overlay" style={{ textAlign: 'center', margin: '1em 0 0 0' }}>
              Log in or create an account with:
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', textAlign: 'center', gap: '0.5em' }}>
              <a href="#" className="google-btn" id="google_connect" onClick={handleGoogleClick}>
                <img src="/images/btn_google_signin_dark_normal_web.png" alt="Sign in with Google" />
              </a>
            </div>
          </div>
          )}

          <div className="loginBottom"></div>
        </div>
      </div>
    </>
  )
}

export default RegisterPage
