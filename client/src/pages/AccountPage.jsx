import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { getMe, updateMe, changePassword, deleteMyAccount } from '../api/auth'
import { getOrders } from '../api/orders'
import { getAddresses, createAddress, updateAddress, deleteAddress } from '../api/address'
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

  const [addresses, setAddresses] = useState([])
  const [addrLoading, setAddrLoading] = useState(false)
  const [addrError, setAddrError] = useState('')
  const [addrForm, setAddrForm] = useState({ fullName: '', street: '', city: '', postcode: '', phone: '', isDefault: false })
  const [editingAddrId, setEditingAddrId] = useState(null)
  const [showAddrForm, setShowAddrForm] = useState(false)
  const [addrSaving, setAddrSaving] = useState(false)

  const [pwCurrent, setPwCurrent] = useState('')
  const [pwNew, setPwNew] = useState('')
  const [pwConfirm, setPwConfirm] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')

  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleteSaving, setDeleteSaving] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState(null)
  const [ordersPagination, setOrdersPagination] = useState(null)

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
    if (activeSection === 'addresses') {
      fetchAddresses()
    }
    if (activeSection === 'orders') {
      setOrdersLoading(true)
      setOrdersError(null)
      getOrders({ page: 1, limit: 10 })
        .then((result) => {
          setOrders(result.orders || [])
          setOrdersPagination(result.pagination || null)
        })
        .catch((err) => setOrdersError(err.message))
        .finally(() => setOrdersLoading(false))
    }
  }, [activeSection])

  async function fetchAddresses() {
    setAddrLoading(true)
    setAddrError('')
    try {
      const data = await getAddresses()
      setAddresses(data || [])
    } catch (err) {
      setAddrError(err.message || 'Failed to load addresses')
    } finally {
      setAddrLoading(false)
    }
  }

  function openAddrForm(addr) {
    if (addr) {
      setAddrForm({ fullName: addr.fullName, street: addr.street, city: addr.city, postcode: addr.postcode || '', phone: addr.phone, isDefault: addr.isDefault })
      setEditingAddrId(addr.id)
    } else {
      setAddrForm({ fullName: '', street: '', city: '', postcode: '', phone: '', isDefault: false })
      setEditingAddrId(null)
    }
    setShowAddrForm(true)
  }

  function cancelAddrForm() {
    setShowAddrForm(false)
    setEditingAddrId(null)
    setAddrForm({ fullName: '', street: '', city: '', postcode: '', phone: '', isDefault: false })
  }

  async function handleAddrSubmit(e) {
    e.preventDefault()
    if (!addrForm.fullName || !addrForm.street || !addrForm.city || !addrForm.phone) {
      setAddrError('Full name, street, city, and phone are required')
      return
    }
    setAddrSaving(true)
    setAddrError('')
    try {
      if (editingAddrId) {
        await updateAddress(editingAddrId, addrForm)
      } else {
        await createAddress(addrForm)
      }
      cancelAddrForm()
      await fetchAddresses()
    } catch (err) {
      setAddrError(err.message || 'Failed to save address')
    } finally {
      setAddrSaving(false)
    }
  }

  async function handleDeleteAddr(id) {
    if (!window.confirm('Delete this address?')) return
    try {
      await deleteAddress(id)
      await fetchAddresses()
    } catch (err) {
      setAddrError(err.message || 'Failed to delete address')
    }
  }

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

  async function handlePasswordChange(e) {
    e.preventDefault()
    setPwError('')
    setPwSuccess('')
    if (pwNew.length < 8) {
      setPwError('New password must be at least 8 characters.')
      return
    }
    if (pwNew !== pwConfirm) {
      setPwError('Passwords do not match.')
      return
    }
    setPwSaving(true)
    try {
      await changePassword(pwCurrent, pwNew)
      setPwSuccess('Password changed successfully.')
      setPwCurrent('')
      setPwNew('')
      setPwConfirm('')
    } catch (err) {
      setPwError(err.message || 'Failed to change password.')
    } finally {
      setPwSaving(false)
    }
  }

  async function handleDeleteAccount() {
    setDeleteError('')
    setDeleteSaving(true)
    try {
      await deleteMyAccount()
      dispatch({ type: 'LOGOUT' })
      navigate('/')
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete account.')
      setDeleteSaving(false)
    }
  }

  if (loading) return <LoadingState>Loading account...</LoadingState>

  function renderSection() {
    switch (activeSection) {
      case 'addresses':
        return (
          <>
            <h2>Personal address book</h2>
            {address && (
              <div className="adresseBloc" style={{ border: '1px solid #d9edf7', background: '#f0f8ff' }}>
                <div>
                  <strong>Profile address</strong>
                  <span className="italic" style={{ display: 'block', color: '#31708f', fontSize: '0.85em', marginBottom: '0.25em' }}>Primary account address</span>
                  {address}
                </div>
              </div>
            )}
            <div className="account_bt_adresse">
              <button type="button" className="btn btn-small btn-vert" onClick={() => openAddrForm(null)}>
                <i className="icon-modifier"></i>Add an address
              </button>
            </div>
            {addrError && <div className="registration_error" style={{ margin: '0.5em 0' }}>{addrError}</div>}
            {showAddrForm && (
              <form onSubmit={handleAddrSubmit} style={{ marginBottom: '1.5em' }}>
                <div className="content_login">
                  <div className="contentDLogin">
                    <div className="h2overlay">{editingAddrId ? 'Edit address' : 'New address'}</div>
                    <div className="loginContent">
                      <div id="creaCompte2">
                        <div className="line">
                          <div className="label">Full name</div>
                          <input type="text" className="inputGrey" placeholder="Full name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} required />
                        </div>
                        <div className="line">
                          <div className="label">Street</div>
                          <input type="text" className="inputGrey" placeholder="Street" value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} required />
                        </div>
                        <div className="line">
                          <div className="label">City</div>
                          <input type="text" className="inputGrey" placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} required />
                        </div>
                        <div className="line">
                          <div className="label">Postcode</div>
                          <input type="text" className="inputGrey" placeholder="Postcode" value={addrForm.postcode} onChange={(e) => setAddrForm({ ...addrForm, postcode: e.target.value })} />
                        </div>
                        <div className="line">
                          <div className="label">Phone</div>
                          <input type="tel" className="inputGrey" placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} required />
                        </div>
                        <div className="line">
                          <div className="label">Default address</div>
                          <input type="checkbox" checked={addrForm.isDefault} onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })} />
                        </div>
                      </div>
                      <div className="loginValid">
                        <button type="submit" className="btn btn-small btn-vert" disabled={addrSaving}>
                          <i className="icon-valider"></i> {addrSaving ? 'Saving...' : 'Save'}
                        </button>
                        <button type="button" className="btn btn-small btn-gris" onClick={cancelAddrForm} style={{ marginLeft: '8px' }}>Cancel</button>
                      </div>
                    </div>
                    <div className="loginBottom"></div>
                  </div>
                </div>
              </form>
            )}
            {addrLoading ? (
              <LoadingState>Loading addresses...</LoadingState>
            ) : addresses.length === 0 ? (
              <p>No address added yet.</p>
            ) : (
              addresses.map((a) => (
                <div className="adresseBloc" key={a.id}>
                  <div>
                    <strong>{a.fullName}</strong><br />
                    {a.street}<br />
                    {a.city}{a.postcode ? `, ${a.postcode}` : ''}<br />
                    {a.phone}
                    {a.isDefault && <span className="italic" style={{ display: 'block', color: '#3c763d' }}>Default address</span>}
                  </div>
                  <div>
                    <button type="button" className="btn btn-small btn-noir" onClick={() => openAddrForm(a)} style={{ marginRight: '6px' }}>
                      <i className="icon-modifier"></i>Modify
                    </button>
                    <button type="button" className="btn btn-small btn-gris" onClick={() => handleDeleteAddr(a.id)}>
                      <i className="icon-supprimer"></i>Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )

      case 'password':
        return (
          <>
            <h2>Change Password</h2>
            {pwSuccess && <div className="success" style={{ color: '#3c763d', background: '#dff0d8', padding: '0.75rem', borderRadius: '3px', marginBottom: '1rem' }}>{pwSuccess}</div>}
            <form onSubmit={handlePasswordChange} className="content_login">
              <div className="contentDLogin">
                <div className="h2overlay">Change your password</div>
                <div className="loginContent">
                  <div id="creaCompte2">
                    <div className="line">
                      <div className="label">Current password</div>
                      <input type="password" className="inputGrey" placeholder="Enter your current password" value={pwCurrent} onChange={(e) => setPwCurrent(e.target.value)} required autoComplete="current-password" />
                    </div>
                    <div className="line">
                      <div className="label">New password</div>
                      <input type="password" className="inputGrey" placeholder="At least 8 characters" value={pwNew} onChange={(e) => setPwNew(e.target.value)} required minLength={8} autoComplete="new-password" />
                    </div>
                    <div className="line">
                      <div className="label">Confirm new password</div>
                      <input type="password" className="inputGrey" placeholder="Re-enter your new password" value={pwConfirm} onChange={(e) => setPwConfirm(e.target.value)} required minLength={8} autoComplete="new-password" />
                    </div>
                  </div>
                  {pwError && <div className="registration_error">{pwError}</div>}
                  <div className="loginValid">
                    <button type="submit" className="btn btn-small btn-vert" disabled={pwSaving}>
                      <i className="icon-valider"></i> {pwSaving ? 'Changing...' : 'Change Password'}
                    </button>
                  </div>
                </div>
                <div className="loginBottom"></div>
              </div>
            </form>
          </>
        )

      case 'orders':
        return (
          <>
            <h2>My Orders</h2>
            {ordersLoading ? (
              <LoadingState>Loading orders...</LoadingState>
            ) : ordersError ? (
              <div className="error">Failed to load orders.</div>
            ) : orders.length === 0 ? (
              <p>You haven't placed any orders yet.</p>
            ) : (
              <div id="panier_content" style={{ border: '1px solid #e6e6e6', borderRadius: 4, overflow: 'hidden' }}>
                {orders.map((order) => {
                  const st = { pending: { bg: '#fcf3cf', color: '#8a6d3b' }, confirmed: { bg: '#d9edf7', color: '#31708f' }, shipped: { bg: '#d9edf7', color: '#31708f' }, delivered: { bg: '#dff0d8', color: '#3c763d' }, cancelled: { bg: '#f2dede', color: '#a94442' } }[order.status] || { bg: '#eee', color: '#666' }
                  return (
                    <Link
                      key={order.id}
                      to={`/orders/${order.id}`}
                      style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
                    >
                      <div
                        className="panier_line"
                        style={{
                          padding: '0.75rem 1rem',
                          borderBottom: '1px solid #e6e6e6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          cursor: 'pointer',
                          transition: 'background 0.15s',
                          fontSize: '1.1em',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#fafafa' }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.85em' }}>
                            Order #{order.id}
                          </div>
                          <div style={{ fontSize: '0.75em', color: '#888', marginTop: '0.15em' }}>
                            {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} — {order.OrderItem?.length || 0} item{(order.OrderItem?.length || 0) !== 1 ? 's' : ''}
                          </div>
                        </div>
                        <div style={{ whiteSpace: 'nowrap', fontWeight: 600, fontSize: '0.85em' }}>
                          ${(order.total || 0).toFixed(2)}
                        </div>
                        <div>
                          <span style={{
                            display: 'inline-block',
                            padding: '2px 7px',
                            borderRadius: '3px',
                            fontSize: '10px',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            background: st.bg,
                            color: st.color,
                          }}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
            {ordersPagination && ordersPagination.totalPages > 1 && (
              <div style={{ marginTop: '0.75rem', fontSize: '0.85em', color: '#888' }}>
                Page {ordersPagination.page} of {ordersPagination.totalPages} ({ordersPagination.total} total)
              </div>
            )}
          </>
        )

      case 'cookies':
        return (
          <>
            <h2>Cookies settings</h2>
            <p>You can manage your cookie preferences at any time. Cookies help us provide you with a better shopping experience by remembering your preferences and personalizing content.</p>
            <p>To update your cookie preferences, please use the cookie consent banner available on the website or adjust your browser settings.</p>
          </>
        )

      case 'subscriptions':
        return (
          <>
            <h2>My subscriptions</h2>
            <p>Manage your newsletter and marketing email subscriptions. You can choose to receive updates about new arrivals, exclusive offers, and promotional events.</p>
            <p>Subscription preferences can be updated from your email settings or by contacting customer care.</p>
          </>
        )

      case 'alerts':
        return (
          <>
            <h2>My news alerts</h2>
            <p>Set up alerts for new arrivals, price drops, and restocks on your favorite brands and products. We will notify you when something catches your eye.</p>
            <p>Alert management is coming soon. In the meantime, add items to your wishlist to track them.</p>
          </>
        )

      case 'tickets':
        return (
          <>
            <h2>Customer Care queries</h2>
            <p>If you have any questions about an order, a product, or need assistance, our Customer Care team is here to help.</p>
            <p>You can contact us through the help page for the fastest response.</p>
            <Link to="/help" className="btn btn-small btn-noir" style={{ display: 'inline-block' }}>
              <i className="icon-flecheDroite"></i> Visit Help Center
            </Link>
          </>
        )

      case 'delete':
        return (
          <>
            <h2>Delete my account</h2>
            <div style={{ background: '#f2dede', border: '1px solid #ebccd1', borderRadius: '4px', padding: '1rem', color: '#a94442', marginBottom: '1rem' }}>
              <strong>Warning:</strong> Deleting your account is permanent and cannot be undone. All your personal data, order history, and preferences will be removed.
            </div>
            {!deleteConfirm ? (
              <>
                <p>If you wish to proceed with account deletion, please click the button below. You will be asked to confirm your decision.</p>
                <p>Before deleting, please ensure you have no pending orders or unresolved returns.</p>
                {deleteError && <div className="registration_error" style={{ margin: '0.5em 0' }}>{deleteError}</div>}
                <button type="button" className="btn btn-small btn-rouge" style={{ display: 'inline-block' }} onClick={() => setDeleteConfirm(true)} disabled={deleteSaving}>
                  <i className="icon-supprimer"></i> Delete my account
                </button>
              </>
            ) : (
              <div style={{ border: '1px solid #a94442', borderRadius: '4px', padding: '1rem', background: '#fff' }}>
                <p style={{ fontWeight: 600, color: '#a94442', marginBottom: '1rem' }}>Are you absolutely sure? This action cannot be undone.</p>
                {deleteError && <div className="registration_error" style={{ margin: '0.5em 0' }}>{deleteError}</div>}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" className="btn btn-small btn-rouge" style={{ display: 'inline-block' }} onClick={handleDeleteAccount} disabled={deleteSaving}>
                    <i className="icon-supprimer"></i> {deleteSaving ? 'Deleting...' : 'Yes, delete my account'}
                  </button>
                  <button type="button" className="btn btn-small btn-gris" style={{ display: 'inline-block' }} onClick={() => { setDeleteConfirm(false); setDeleteError('') }} disabled={deleteSaving}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </>
        )

      case 'messages':
        return (
          <>
            <h2>My messages</h2>
            <p>Your messages and communications from Family Spirit will appear here. This includes order confirmations, shipping updates, and promotional communications.</p>
            <p>For immediate assistance, please visit our <Link to="/help">Help Center</Link>.</p>
          </>
        )

      case 'sponsorships':
        return (
          <>
            <h2>My sponsorships</h2>
            <p>Invite your friends to Family Spirit and earn rewards! When a friend places their first order using your referral link, you both receive a discount on your next purchase.</p>
            <p>Sponsorship program details and rewards are managed through your account. Share your referral link with friends and family to start earning.</p>
            <Link to="/sponsor" className="btn btn-small btn-vert" style={{ display: 'inline-block' }}>
              <i className="icon-flecheDroite"></i> Learn More
            </Link>
          </>
        )

      case 'loyalty':
        return (
          <>
            <h2>Loyalty Points & Club</h2>
            <p>Earn points with every purchase and enjoy exclusive member benefits. The more you shop, the more you save.</p>
            <p>Loyalty points can be redeemed on future orders. Members also get early access to sales, exclusive promotions, and free shipping on select orders.</p>
            <p>Your current loyalty status and points balance will be displayed here once the program is fully active.</p>
          </>
        )

      case 'gift-voucher':
        return (
          <>
            <h2>Activate a gift voucher</h2>
            <p>Have a gift voucher or gift card? Enter the code during checkout to apply the balance to your order.</p>
            <p>You can also check your gift card balance and history.</p>
            <Link to="/gift-voucher" className="btn btn-small btn-rouge" style={{ display: 'inline-block' }}>
              <i className="icon-flecheDroite"></i> Manage Gift Cards
            </Link>
          </>
        )

      case 'family':
      case 'professional':
      case 'housing':
      case 'shoes':
      case 'internet':
        return (
          <>
            <h2>{
              { family: 'Family situation', professional: 'Professional status', housing: 'Housing situation', shoes: 'Shoes and me', internet: 'Internet and me' }[activeSection]
            }</h2>
            <p>Help us personalize your shopping experience by sharing a few details about yourself. This information helps us recommend the best products for you.</p>
            <p>Your profile information is kept private and will never be shared with third parties without your consent.</p>
            <div className="line">
              <div className="label">Status</div>
              <span className="inputGrey" style={{ display: 'block', padding: '8px 10px', border: '1px solid #ccc', borderRadius: '3px', background: '#f5f5f5' }}>Not specified</span>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.9em', color: '#888' }}>Profile questionnaire coming soon. You will be able to update this information here.</p>
          </>
        )

      default:
        return editing ? (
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
                  {saveSuccess && <div className="success" style={{ color: '#3c763d', margin: '0.5em 0', padding: '6px 12px', background: '#dff0d8', borderRadius: '3px' }}>{saveSuccess}</div>}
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
        )
    }
  }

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
                <li><a href="#my-orders" onClick={(e) => { e.preventDefault(); setActiveSection('orders'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'orders' ? 'true' : 'false'}>My orders</a></li>
                <li><a href="#my-password" onClick={(e) => { e.preventDefault(); setActiveSection('password'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'password' ? 'true' : 'false'}>My password</a></li>
                <li><a href="#my-cookies" onClick={(e) => { e.preventDefault(); setActiveSection('cookies'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'cookies' ? 'true' : 'false'}>My cookies settings</a></li>
                <li><a href="#my-subscriptions" onClick={(e) => { e.preventDefault(); setActiveSection('subscriptions'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'subscriptions' ? 'true' : 'false'}>My subscriptions</a></li>
                <li><a href="#my-alerts" onClick={(e) => { e.preventDefault(); setActiveSection('alerts'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'alerts' ? 'true' : 'false'}>My news alerts</a></li>
                <li><a href="#my-tickets" onClick={(e) => { e.preventDefault(); setActiveSection('tickets'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'tickets' ? 'true' : 'false'}>See Customer Care queries</a></li>
                <li><a href="#delete-account" onClick={(e) => { e.preventDefault(); setActiveSection('delete'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'delete' ? 'true' : 'false'}>Delete my account</a></li>
              </ul>
            </li>
            <li>
              <div
                id="Messages_divid"
                className={expanded.Messages ? 'minus' : 'plus'}
                onClick={() => toggleSection('Messages')}
              >My messages</div>
              <ul style={{ display: expanded.Messages ? 'block' : 'none' }} className="smenuCompte" id="Messages_ulid">
                <li><a href="#inbox" onClick={(e) => { e.preventDefault(); setActiveSection('messages'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'messages' ? 'true' : 'false'}>Consult my messages</a></li>
              </ul>
            </li>
            <li>
              <div
                id="Advantage_divid"
                className={expanded.Advantage ? 'minus' : 'plus'}
                onClick={() => toggleSection('Advantage')}
              >My vouchers</div>
              <ul style={{ display: expanded.Advantage ? 'block' : 'none' }} className="smenuCompte" id="Advantage_ulid">
                <li><a href="#sponsorship" onClick={(e) => { e.preventDefault(); setActiveSection('sponsorships'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'sponsorships' ? 'true' : 'false'}>My sponsorships</a></li>
                <li><a href="#loyalty" onClick={(e) => { e.preventDefault(); setActiveSection('loyalty'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'loyalty' ? 'true' : 'false'}>My Loyalty Points / Loyalty Club</a></li>
                <li><a href="#gift-card" onClick={(e) => { e.preventDefault(); setActiveSection('gift-voucher'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'gift-voucher' ? 'true' : 'false'}>Activate a gift voucher</a></li>
              </ul>
            </li>
            <li>
              <div
                id="Profile_divid"
                className={expanded.Profile ? 'minus' : 'plus'}
                onClick={() => toggleSection('Profile')}
              >My Profile</div>
              <ul style={{ display: expanded.Profile ? 'block' : 'none' }} className="smenuCompte" id="Profile_ulid">
                <li><a href="#family" onClick={(e) => { e.preventDefault(); setActiveSection('family'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'family' ? 'true' : 'false'}>Family situation</a></li>
                <li><a href="#professional" onClick={(e) => { e.preventDefault(); setActiveSection('professional'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'professional' ? 'true' : 'false'}>Professional status</a></li>
                <li><a href="#housing" onClick={(e) => { e.preventDefault(); setActiveSection('housing'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'housing' ? 'true' : 'false'}>Housing situation</a></li>
                <li><a href="#shoes" onClick={(e) => { e.preventDefault(); setActiveSection('shoes'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'shoes' ? 'true' : 'false'}>Shoes and me</a></li>
                <li><a href="#internet" onClick={(e) => { e.preventDefault(); setActiveSection('internet'); document.getElementById('affiche').scrollIntoView() }} data-active={activeSection === 'internet' ? 'true' : 'false'}>Internet and me</a></li>
              </ul>
            </li>
          </ul>
        </div>

        <div className="contentD_compte" id="affiche">
          {renderSection()}
        </div>
      </div>
      <div id="contentBottom"></div>
    </div>
  )
}

export default AccountPage
