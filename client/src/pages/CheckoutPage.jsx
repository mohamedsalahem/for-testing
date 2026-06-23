import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getCart } from '../api/cart'
import { getAddresses } from '../api/addresses'
import { getShippingOptions, calculateCheckout, createOrder } from '../api/checkout'

function CheckoutPage() {
  const { user } = useApp()
  const navigate = useNavigate()

  const [addresses, setAddresses] = useState([])
  const [shippingOptions, setShippingOptions] = useState([])
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [selectedShipping, setSelectedShipping] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('card')

  const [totals, setTotals] = useState({ subtotal: 0, discount: 0, shipping: 0, total: 0 })

  useEffect(() => {
    async function load() {
      try {
        const [cartData, addrData, shipData] = await Promise.all([
          getCart(),
          getAddresses().catch(() => []),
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
        setAddresses(addrData || [])
        setShippingOptions(shipData || [])
        if (addrData && addrData.length > 0) {
          const def = addrData.find(a => a.isDefault) || addrData[0]
          setSelectedAddressId(def.id)
        }
        if (shipData && shipData.length > 0) {
          setSelectedShipping(shipData[0].id)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const fetchTotals = useCallback(async (shippingId) => {
    if (!shippingId) return
    try {
      const result = await calculateCheckout({ shippingOption: shippingId })
      setTotals({
        subtotal: result.subtotal ?? 0,
        discount: result.discount ?? 0,
        shipping: result.shipping ?? 0,
        total: result.total ?? 0,
      })
    } catch {
      const sub = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
      const ship = shippingOptions.find(s => s.id === shippingId)
      setTotals({ subtotal: sub, discount: 0, shipping: ship ? ship.price : 0, total: sub + (ship ? ship.price : 0) })
    }
  }, [cartItems, shippingOptions])

  useEffect(() => {
    if (selectedShipping) {
      fetchTotals(selectedShipping)
    }
  }, [selectedShipping, fetchTotals])

  function handleShippingChange(id) {
    setSelectedShipping(id)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!selectedAddressId) {
      setError('Please select a shipping address')
      return
    }
    if (!selectedShipping) {
      setError('Please select a shipping option')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const addr = addresses.find(a => a.id === selectedAddressId)
      const addressStr = `${addr.fullName}, ${addr.street}, ${addr.city}, ${addr.phone}`
      const order = await createOrder({
        shippingAddress: addressStr,
        paymentMethod,
        shippingOption: selectedShipping,
      })
      navigate('/order-confirmation', { state: { order } })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div id="contentTop"><h1>Checkout</h1></div>
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div id="emptyCart">
        <div className="panier_title">Your cart is empty</div>
        <p><a href="/women/shoes">Continue shopping</a></p>
      </div>
    )
  }

  return (
    <div id="parent">
    <div id="contenu">
      <div className="panier_title">Checkout</div>

      {error && <div style={{ color: '#c30040', padding: '0.5rem 0' }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '2', minWidth: '300px' }}>

            <div className="adv_title_menu_categories" style={{ marginTop: '1rem' }}>Shipping Address</div>
            {addresses.length === 0 && <p style={{ fontSize: '14px', color: '#666' }}>No saved addresses. Please add one in your account.</p>}
            {addresses.map(addr => (
              <label key={addr.id} style={{ display: 'block', padding: '0.5rem', margin: '0.25rem 0', border: selectedAddressId === addr.id ? '2px solid #c30040' : '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>
                <input type="radio" name="address" value={addr.id} checked={selectedAddressId === addr.id} onChange={() => setSelectedAddressId(addr.id)} style={{ marginRight: '0.5rem' }} />
                {addr.fullName}, {addr.street}, {addr.city} — {addr.phone}
              </label>
            ))}

            <div className="adv_title_menu_categories" style={{ marginTop: '1rem' }}>Shipping Method</div>
            {shippingOptions.map(opt => (
              <label key={opt.id} style={{ display: 'block', padding: '0.5rem', margin: '0.25rem 0', border: selectedShipping === opt.id ? '2px solid #c30040' : '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>
                <input type="radio" name="shipping" value={opt.id} checked={selectedShipping === opt.id} onChange={() => handleShippingChange(opt.id)} style={{ marginRight: '0.5rem' }} />
                {opt.name} — ${opt.price.toFixed(2)} ({opt.days})
              </label>
            ))}

            <div className="adv_title_menu_categories" style={{ marginTop: '1rem' }}>Payment Method</div>
            <label style={{ display: 'block', padding: '0.5rem', margin: '0.25rem 0', border: paymentMethod === 'card' ? '2px solid #c30040' : '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>
              <input type="radio" name="payment" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} style={{ marginRight: '0.5rem' }} />
              Credit Card
            </label>
            <label style={{ display: 'block', padding: '0.5rem', margin: '0.25rem 0', border: paymentMethod === 'paypal' ? '2px solid #c30040' : '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>
              <input type="radio" name="payment" value="paypal" checked={paymentMethod === 'paypal'} onChange={() => setPaymentMethod('paypal')} style={{ marginRight: '0.5rem' }} />
              PayPal
            </label>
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
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '0.25rem 0' }}>
              <span>Shipping</span>
              <span>${totals.shipping.toFixed(2)}</span>
            </div>
            {totals.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '0.25rem 0', color: '#00a651' }}>
                <span>Discount</span>
                <span>-${totals.discount.toFixed(2)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 'bold', padding: '0.75rem 0', borderTop: '2px solid #333', marginTop: '0.5rem' }}>
              <span>Total</span>
              <span>${totals.total.toFixed(2)}</span>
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
