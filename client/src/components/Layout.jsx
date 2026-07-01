import { useState, useEffect, useRef, useCallback } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import InstallPrompt from './InstallPrompt.jsx'

const COOKIE_KEY = 'spartoo_cookie_consent'

function Layout() {
  const [showCookies, setShowCookies] = useState(false)
  const cookieRef = useRef(null)
  const prevFocusRef = useRef(null)
  const mainRef = useRef(null)

  useEffect(() => {
    if (!localStorage.getItem(COOKIE_KEY)) {
      setShowCookies(true)
    }
  }, [])

  useEffect(() => {
    if (showCookies && cookieRef.current) {
      prevFocusRef.current = document.activeElement
      const firstButton = cookieRef.current.querySelector('button')
      if (firstButton) firstButton.focus()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [showCookies])

  function handleConsent(value) {
    localStorage.setItem(COOKIE_KEY, value)
    setShowCookies(false)
    if (prevFocusRef.current && prevFocusRef.current.focus) {
      prevFocusRef.current.focus()
    }
  }

  function handleCookieKeyDown(e) {
    if (e.key === 'Tab') {
      const buttons = cookieRef.current.querySelectorAll('button')
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  const announceRef = useRef(null)
  const announce = useCallback((message) => {
    if (announceRef.current) {
      announceRef.current.textContent = ''
      requestAnimationFrame(() => {
        announceRef.current.textContent = message
      })
    }
  }, [])

  return (
    <>
      <style>{`.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}`}</style>
      <div aria-live="polite" aria-atomic="true" className="sr-only" id="a11y-announce" ref={announceRef}></div>
      {showCookies && (
      <div className="cookies_info" ref={cookieRef} onKeyDown={handleCookieKeyDown} role="dialog" aria-modal="true" aria-label="Cookie consent" aria-describedby="cookie-desc">
        <div className="cookies_info-pop">
          <div className="cookies_info-pop-title" id="cookie-title">Manage your cookies preferences</div>
          <div className="cookies_info-pop-text" id="cookie-desc">This website uses cookies that are strictly necessary for the operation of the website, as well as for the personalization of content and traffic analysis. Our partners use cookies to display personalized advertising based on your browsing and profile. If you click on "Accept all and close" below, you can change your preferences at any time through your customer account. If you click on "refuse all", only cookies strictly necessary for the operation of the site will be used.</div>
          <div className="cookies_info-pop-buttons">
            <button className="cookies_info-pop-buttons-refuse" onClick={() => handleConsent('refused')}>Refuse all</button>
            <button className="cookies_info-pop-buttons-accept" onClick={() => handleConsent('accepted')}>Accept all and close</button>
          </div>
        </div>
      </div>
      )}
      <a href="#main-content" className="skip-link" style={{ position: 'absolute', left: '-9999px', top: 0, zIndex: 9999, padding: '1em', background: '#000', color: '#fff', textDecoration: 'none', fontSize: '1rem' }} onFocus={(e) => { e.target.style.left = '0'; e.target.style.position = 'fixed' }} onBlur={(e) => { e.target.style.left = '-9999px'; e.target.style.position = 'absolute' }}>Skip to main content</a>
      <Header announce={announce} />
      <div id="skip-link-anchor"></div>
      <main id="main-content" ref={mainRef}>
        <Outlet context={{ announce }} />
      </main>
      <Footer />
      <InstallPrompt />
    </>
  )
}

export default Layout
