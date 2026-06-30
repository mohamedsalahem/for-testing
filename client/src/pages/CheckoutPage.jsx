import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCart } from '../api/cart'
import { createOrder, getShippingOptions, calculateCheckout } from '../api/checkout'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'
import { SEOHead } from '../components/SEOHead'

function CheckoutPage() {
  const navigate = useNavigate()

  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const [shippingOptions, setShippingOptions] = useState([])
  const [selectedShipping, setSelectedShipping] = useState('')
  const [costData, setCostData] = useState(null)

  const [fullName, setFullName] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [phone, setPhone] = useState('')
  const [phone2, setPhone2] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [cartData, shippingData] = await Promise.all([
          getCart(),
          getShippingOptions(),
        ])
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
        setShippingOptions(shippingData)
        if (shippingData.length > 0) {
          setSelectedShipping(shippingData[0].id)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    if (cartItems.length > 0 && selectedShipping) {
      calculateCheckout({ shippingOption: selectedShipping })
        .then(data => setCostData(data))
        .catch(() => setCostData(null))
    } else {
      setCostData(null)
    }
  }, [cartItems, selectedShipping])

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
        shippingOption: selectedShipping,
      })
      navigate('/order-confirmation', { state: { order } })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState>Loading checkout...</LoadingState>

  if (!cartItems || cartItems.length === 0) {
    return <EmptyState title="Your cart is empty" actionLabel="Continue shopping" actionLink="/women/shoes" />
  }

  const subtotal = costData ? costData.subtotal : cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const shippingCost = costData ? costData.shipping : 0
  const total = costData ? costData.total : subtotal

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
              <label htmlFor="checkout-fullname" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Full Name <span style={{ color: 'red' }}>*</span></label>
              <input id="checkout-fullname" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="Full Name" />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="checkout-address" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Address <span style={{ color: 'red' }}>*</span></label>
              <input id="checkout-address" type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="Street address" />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="checkout-city" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>City <span style={{ color: 'red' }}>*</span></label>
              <input id="checkout-city" type="text" value={city} onChange={(e) => setCity(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="City" />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="checkout-phone" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Phone Number <span style={{ color: 'red' }}>*</span></label>
              <input id="checkout-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="Phone number" />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="checkout-phone2" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Additional Phone Number</label>
              <input id="checkout-phone2" type="tel" value={phone2} onChange={(e) => setPhone2(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                placeholder="Additional phone number (optional)" />
            </div>

            <div className="adv_title_menu_categories" style={{ marginTop: '1.5rem' }}>Shipping Method</div>
            {shippingOptions.map(option => (
              <label key={option.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', padding: '0.5rem', border: selectedShipping === option.id ? '2px solid #333' : '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>
                <input
                  type="radio"
                  name="shippingOption"
                  value={option.id}
                  checked={selectedShipping === option.id}
                  onChange={() => setSelectedShipping(option.id)}
                />
                <div>
                  <strong>{option.name}</strong>
                  <span style={{ marginLeft: '0.5rem', color: '#666' }}>{option.days}</span>
                </div>
              </label>
            ))}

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