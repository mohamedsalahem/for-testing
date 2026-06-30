import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { getMe, updateMe } from '../api/auth'
import LoadingState from '../components/LoadingState'
import { SEOHead } from '../components/SEOHead'

function Field({ label, value, field, type, maxLen, editing, onChange }) {
  const autoMap = { firstname: 'given-name', lastname: 'family-name', email_address: 'email', address: 'street-address' }
  return (
    <div className="line">
      <div className="label">{label}</div>
      {editing ? (
        <input
          type={type || 'text'}
          name={field}
          className="inputGrey"
          maxLength={maxLen || (type === 'email' ? 128 : 100)}
          autoComplete={autoMap[field] || field}
          placeholder={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <span className="inputGrey" style={{ display: 'block', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '3px', background: '#f5f5f5', cursor: 'default' }}>
          {value || '\u00A0'}
        </span>
      )}
    </div>
  )
}

function AccountPage() {
  const { user } = useApp()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const menuRef = useRef(null)

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [editing, setEditing] = useState(false)
  const [activeSection, setActiveSection] = useState('details')

  const [expanded, setExpanded] = useState({
    MyAccount: true,
    Messages: false,
    Advantage: false,
    Profile: false,
  })

  const displayCursorPosition = useCallback(() => {
    if (!menuRef.current) return
    const active = menuRef.current.querySelector('.smenuCompte a[data-active="true"]')
    const cursor = menuRef.current.querySelector('.menuCursor')
    if (active && cursor) {
      const itemLi = active.closest('li')
      if (itemLi) {
        cursor.style.top = itemLi.offsetTop + 'px'
      }
    }
  }, [])

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '')
      setLastName(user.lastName || '')
      setEmail(user.email || '')
      setAddress(user.address || '')
      setLoading(false)
    } else {
      getMe()
        .then((data) => {
          setFirstName(data.firstName || '')
          setLastName(data.lastName || '')
          setEmail(data.email || '')
          setAddress(data.address || '')
        })
        .catch(() => navigate('/login'))
        .finally(() => setLoading(false))
    }
  }, [user])

  useEffect(() => {
    displayCursorPosition()
  }, [expanded, activeSection, displayCursorPosition])

  function toggleSection(key) {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function handleLogout() {
    dispatch({ type: 'LOGOUT' })
    navigate('/')
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaveError('')
    setSaveSuccess('')
    setSaving(true)
    try {
      const updated = await updateMe({ firstName, lastName, email, address })
      dispatch({ type: 'SET_USER', payload: updated.user || updated })
      setSaveSuccess('Profile updated successfully.')
      setEditing(false)
    } catch (err) {
      if (err.message?.includes('401')) { navigate('/login'); return }
      setSaveError(err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  function toggleSidebar() {
    setSidebarOpen((prev) => !prev)
  }

  const menuWidth = menuRef.current ? menuRef.current.offsetWidth : 340
  const sidebarStyle = sidebarOpen
    ? { marginLeft: 0 }
    : { marginLeft: `-${menuWidth}px` }

  const hamburgerStyle = {
    position: 'absolute',
    left: sidebarOpen ? `${menuWidth - 54}px` : '0px',
    top: 0,
    zIndex: 3,
    transition: 'left 0.5s',
  }

  function startEditing() {
    setEditing(true)
    setSaveSuccess('')
    setSaveError('')
  }

  function cancelEditing() {
    if (user) {
      setFirstName(user.firstName || '')
      setLastName(user.lastName || '')
      setEmail(user.email || '')
      setAddress(user.address || '')
    }
    setEditing(false)
    setSaveSuccess('')
    setSaveError('')
  }

  if (loading) return <LoadingState>Loading account...</LoadingState>

    return (
      <div id="parent">
        <SEOHead title="My Account" description="Manage your Family Spirit account settings." noindex />
        <div id="contentTopCompte">
        <a onClick={(e) => { e.preventDefault(); handleLogout() }} className="deconnect" style={{ cursor: 'pointer' }}>Sign Out</a>
        <h1>Welcome {firstName || lastName ? `${firstName} ${lastName}` : email}</h1>
      </div>
      <div id="contentCompte" style={{ position: 'relative' }}>
        <div
          className={'menu-icon' + (sidebarOpen ? ' is-opened' : '')}
          style={hamburgerStyle}
          onClick={toggleSidebar}
        >
          <span></span>
        </div>
        <div className="contentG_compte" ref={menuRef} style={sidebarStyle}>
          <div className="menuCursor" style={{ marginTop: 0 }}></div>
          <ul className="menuCompte">
            <li>
              <div
                id="MyAccount_divid"
                className={expanded.MyAccount ? 'minus' : 'plus'}
                onClick={() => toggleSection('MyAccount')}
              >My account</div>
              <ul style={{ display: expanded.MyAccount ? 'block' : 'none' }} className="smenuCompte" id="MyAccount_ulid">
                <li><a href="#my-details" onClick={(e) => { e.preventDefault(); setActiveSection('details'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'details' ? 'true' : 'false'}>My details</a></li>
                <li><a href="#my-addresses" onClick={(e) => { e.preventDefault(); setActiveSection('addresses'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'addresses' ? 'true' : 'false'}>My addresses</a></li>
                <li><a href="#my-password" onClick={(e) => e.preventDefault()}>My password</a></li>
                <li><a href="#my-cookies" onClick={(e) => e.preventDefault()}>My cookies settings</a></li>
                <li><a href="#my-subscriptions" onClick={(e) => e.preventDefault()}>My subscriptions</a></li>
                <li><a href="#my-alerts" onClick={(e) => e.preventDefault()}>My news alerts</a></li>
                <li><a href="#my-tickets" onClick={(e) => e.preventDefault()}>See Customer Care queries</a></li>
                <li><a href="#delete-account" onClick={(e) => e.preventDefault()}>Delete my account</a></li>
              </ul>
            </li>
            <li>
              <div
                id="Messages_divid"
                className={expanded.Messages ? 'minus' : 'plus'}
                onClick={() => toggleSection('Messages')}
              >My messages</div>
              <ul style={{ display: expanded.Messages ? 'block' : 'none' }} className="smenuCompte" id="Messages_ulid">
                <li><a href="#inbox" onClick={(e) => e.preventDefault()}>Consult my messages</a></li>
              </ul>
            </li>
            <li>
              <div
                id="Advantage_divid"
                className={expanded.Advantage ? 'minus' : 'plus'}
                onClick={() => toggleSection('Advantage')}
              >My vouchers</div>
              <ul style={{ display: expanded.Advantage ? 'block' : 'none' }} className="smenuCompte" id="Advantage_ulid">
                <li><a href="#sponsorship" onClick={(e) => e.preventDefault()}>My sponsorships</a></li>
                <li><a href="#loyalty" onClick={(e) => e.preventDefault()}>My Loyalty Points / Loyalty Club</a></li>
                <li><a href="#gift-card" onClick={(e) => e.preventDefault()}>Activate a gift voucher</a></li>
              </ul>
            </li>
            <li>
              <div
                id="Profile_divid"
                className={expanded.Profile ? 'minus' : 'plus'}
                onClick={() => toggleSection('Profile')}
              >My Profile</div>
              <ul style={{ display: expanded.Profile ? 'block' : 'none' }} className="smenuCompte" id="Profile_ulid">
                <li><a href="#family" onClick={(e) => e.preventDefault()}>Family situation</a></li>
                <li><a href="#professional" onClick={(e) => e.preventDefault()}>Professional status</a></li>
                <li><a href="#housing" onClick={(e) => e.preventDefault()}>Housing situation</a></li>
                <li><a href="#shoes" onClick={(e) => e.preventDefault()}>Shoes and me</a></li>
                <li><a href="#internet" onClick={(e) => e.preventDefault()}>Internet and me</a></li>
              </ul>
            </li>
          </ul>
        </div>

        <div className="contentD_compte" id="affiche">
          {activeSection === 'addresses' ? (
            <>
              <h2>Personal address book</h2>
              <div className="account_bt_adresse">
                <button type="button" className="btn btn-small btn-vert" onClick={() => { setActiveSection('details'); setEditing(true); }}>
                  <i className="icon-modifier"></i>Add an address
                </button>
              </div>
              {address ? (
                <>
                  <h3>My main address</h3>
                  <div className="italic">This address is used as the main address for shipping and invoicing all your orders.</div>
                  <div className="adresseBloc">
                    <div>
                      {firstName} {lastName}<br />
                      {address.split('\n').map((line, i) => <span key={i}>{line}<br /></span>)}
                    </div>
                    <div>
                      <button type="button" className="btn btn-small btn-noir" onClick={() => { setActiveSection('details'); setEditing(true); }}>
                        <i className="icon-modifier"></i>Modify
                      </button>
                      <br /><br />
                    </div>
                  </div>
                </>
              ) : (
                <p>No address added yet.</p>
              )}
              <h3>My other addresses</h3>
              <div className="adresseBlocList"></div>
            </>
          ) : editing ? (
            <form name="accountForm" onSubmit={handleSave}>
              <div className="content_login">
                <div className="contentDLogin">
                  <div className="h2overlay">Account Information</div>
                  <div className="loginContent">
                    <div id="creaCompte2">
                      <Field label="First name" field="firstname" value={firstName} editing={true} onChange={setFirstName} />
                      <Field label="Last name" field="lastname" value={lastName} editing={true} onChange={setLastName} />
                      <Field label="Email address" field="email_address" value={email} type="email" editing={true} onChange={setEmail} />
                      <Field label="Address" field="address" value={address} editing={true} onChange={setAddress} />
                    </div>

                    {saveSuccess && <div style={{ color: '#3c763d', margin: '0.5em 0', padding: '6px 12px', background: '#dff0d8', borderRadius: '3px' }}>{saveSuccess}</div>}
                    {saveError && <div className="registration_error" style={{ margin: '0.5em 0' }}>{saveError}</div>}

                    <div className="loginValid">
                      <button type="submit" className="btn btn-small btn-vert" disabled={saving}>
                        <i className="icon-valider"></i> {saving ? 'Saving...' : 'Save'}
                      </button>
                      <button type="button" className="btn btn-small btn-gris" onClick={cancelEditing} style={{ marginLeft: '8px' }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                  <div className="loginBottom"></div>
                </div>
              </div>
            </form>
          ) : (
            <div className="content_login">
              <div className="contentDLogin">
                <div className="h2overlay">Account Information</div>
                <div className="loginContent">
                  <div id="creaCompte2">
                    <Field label="First name" field="firstname" value={firstName} editing={false} onChange={setFirstName} />
                    <Field label="Last name" field="lastname" value={lastName} editing={false} onChange={setLastName} />
                    <Field label="Email address" field="email_address" value={email} type="email" editing={false} onChange={setEmail} />
                    <Field label="Address" field="address" value={address} editing={false} onChange={setAddress} />
                  </div>
                  <div className="loginValid">
                    <button type="button" className="btn btn-small btn-noir" onClick={startEditing}>
                      <i className="icon-valider"></i> Edit
                    </button>
                  </div>
                </div>
                <div className="loginBottom"></div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div id="contentBottom"></div>
    </div>
  )
}

export default AccountPage
