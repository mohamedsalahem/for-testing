import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import InstallPrompt from './InstallPrompt.jsx'

const COOKIE_KEY = 'spartoo_cookie_consent'

function Layout() {
  const [showCookies, setShowCookies] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem(COOKIE_KEY)) {
      setShowCookies(true)
    }
  }, [])

  function handleConsent(value) {
    localStorage.setItem(COOKIE_KEY, value)
    setShowCookies(false)
  }

  return (
    <>
      {showCookies && (
      <div className="cookies_info">
        <div className="cookies_info-pop">
          <div className="cookies_info-pop-title">Manage your cookies preferences</div>
          <div className="cookies_info-pop-text">This website uses cookies that are strictly necessary for the operation of the website, as well as for the personalization of content and traffic analysis. Our partners use cookies to display personalized advertising based on your browsing and profile. If you click on "Accept all and close" below, you can change your preferences at any time through your customer account. If you click on "refuse all", only cookies strictly necessary for the operation of the site will be used.</div>
          <div className="cookies_info-pop-buttons">
            <button className="cookies_info-pop-buttons-refuse" onClick={() => handleConsent('refused')}>Refuse all</button>
            <button className="cookies_info-pop-buttons-accept" onClick={() => handleConsent('accepted')}>Accept all and close</button>
          </div>
        </div>
      </div>
      )}
      <Header />
      <div id="skip-link-anchor"></div>
      <div id="skip-link-anchor"></div>
      <Outlet />
      <Footer />
      <InstallPrompt />
    </>
  )
}

export default Layout
