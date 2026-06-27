import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getCart } from '../api/cart'
import { createOrder } from '../api/checkout'
import { SEOHead } from '../components/SEOHead'

function CheckoutPage() {
  const { user } = useApp()
  const navigate = useNavigate()

  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const [fullName, setFullName] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [phone, setPhone] = useState('')
  const [phone2, setPhone2] = useState('')

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const shippingCost = subtotal >= 50 ? 0 : 5.99
  const total = subtotal + shippingCost

  useEffect(() => {
    async function load() {
      try {
        const cartData = await getCart()
        const items = (cartData.CartItem || []).map(item => ({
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
        setCartItems(items)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!fullName.trim() || !address.trim() || !city.trim() || !phone.trim()) {
      setError('Please fill in all required fields: Full Name, Address, City, and Phone Number')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const phonePart = phone2.trim() ? ` / ${phone2.trim()}` : ''
      const addressStr = `${fullName.trim()}, ${address.trim()}, ${city.trim()}, ${phone.trim()}${phonePart}`
      const order = await createOrder({
        shippingAddress: addressStr,
        paymentMethod: 'card',
        shippingOption: 'standard',
      })
      navigate('/order-confirmation', { state: { order } })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div id="parent">
        <SEOHead title="Checkout" description="Complete your purchase." noindex />
        <div id="contenu">
          <div className="panier_title">Checkout</div>
          <div className="loading">Loading checkout...</div>
        </div>
      </div>
    )
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div id="parent">
        <SEOHead title="Checkout" description="Complete your purchase." noindex />
        <div id="emptyCart">
          <div className="panier_title">Your cart is empty</div>
          <p><a href="/women/shoes">Continue shopping</a></p>
        </div>
      </div>
    )
  }

    return (
      <div id="parent">
        <SEOHead title="Checkout" description="Complete your purchase." noindex />
      <div id="contenu">
        <div className="panier_title">Checkout</div>

      {error && <div className="registration_error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '2', minWidth: '300px' }}>

            <div className="adv_title_menu_categories" style={{ marginTop: '1rem' }}>Shipping Address</div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Full Name <span style={{ color: 'red' }}>*</span></label>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="Full Name" />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Address <span style={{ color: 'red' }}>*</span></label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="Street address" />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>City <span style={{ color: 'red' }}>*</span></label>
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="City" />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Phone Number <span style={{ color: 'red' }}>*</span></label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="Phone number" />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Additional Phone Number</label>
              <input type="tel" value={phone2} onChange={(e) => setPhone2(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="Additional phone number (optional)" />
            </div>


          </div>

          <div style={{ flex: '1', minWidth: '250px', border: '1px solid #ccc', padding: '1rem', borderRadius: '4px', alignSelf: 'flex-start' }}>
            <div className="panier_title" style={{ fontSize: '16px', marginBottom: '1rem' }}>Order Summary</div>
            {cartItems.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '0.25rem 0', borderBottom: '1px solid #eee' }}>
                <span>{item.brandName} {item.name} x{item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '0.5rem 0', marginTop: '0.5rem' }}>
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '0.25rem 0' }}>
              <span>Shipping</span>
              <span>${shippingCost.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 'bold', padding: '0.75rem 0', borderTop: '2px solid #333', marginTop: '0.5rem' }}>
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <button
              type="submit"
              className="btn btn-rouge"
              disabled={submitting}
              style={{ width: '100%', marginTop: '1rem', padding: '0.75rem', fontSize: '16px' }}
            >
              {submitting ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
    </div>
  )
}

export default CheckoutPage