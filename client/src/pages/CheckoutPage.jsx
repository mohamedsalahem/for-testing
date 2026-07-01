import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCart } from '../api/cart'
import { createOrder, getShippingOptions, calculateCheckout } from '../api/checkout'
import { validateCoupon } from '../api/coupon'
import { validateGiftCard } from '../api/giftcard'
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
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)

  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponError, setCouponError] = useState(null)
  const [couponSuccess, setCouponSuccess] = useState(null)
  const [couponLoading, setCouponLoading] = useState(false)

  const [giftCardCode, setGiftCardCode] = useState('')
  const [appliedGiftCard, setAppliedGiftCard] = useState(null)
  const [giftCardError, setGiftCardError] = useState(null)
  const [giftCardSuccess, setGiftCardSuccess] = useState(null)
  const [giftCardLoading, setGiftCardLoading] = useState(false)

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
      const params = { shippingOption: selectedShipping }
      if (appliedCoupon) params.couponCode = appliedCoupon.code
      if (appliedGiftCard) params.giftCardCode = appliedGiftCard.code
      calculateCheckout(params)
        .then(data => setCostData(data))
        .catch(() => setCostData(null))
    } else {
      setCostData(null)
    }
  }, [cartItems, selectedShipping, appliedCoupon, appliedGiftCard])

  async function handleApplyCoupon() {
    const code = couponCode.trim()
    if (!code) return
    setCouponError(null)
    setCouponSuccess(null)
    setCouponLoading(true)
    try {
      const result = await validateCoupon(code)
      if (result.valid) {
        setAppliedCoupon({ code: result.code, type: result.type, value: result.value })
        setCouponCode('')
        setCouponSuccess('Coupon applied!')
      } else {
        setCouponError(result.error || 'Invalid coupon code')
      }
    } catch (err) {
      setCouponError(err.message || 'Failed to validate coupon')
    } finally {
      setCouponLoading(false)
    }
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null)
    setCouponError(null)
    setCouponSuccess(null)
  }

  async function handleApplyGiftCard() {
    const code = giftCardCode.trim()
    if (!code) return
    setGiftCardError(null)
    setGiftCardSuccess(null)
    setGiftCardLoading(true)
    try {
      const result = await validateGiftCard(code)
      if (result.valid) {
        if (result.balance <= 0) {
          setGiftCardError('This gift card has no remaining balance')
          return
        }
        setAppliedGiftCard({ code: result.code, balance: result.balance })
        setGiftCardCode('')
        setGiftCardSuccess('Gift card applied!')
      } else {
        setGiftCardError(result.error || 'Invalid gift card code')
      }
    } catch (err) {
      setGiftCardError(err.message || 'Failed to validate gift card')
    } finally {
      setGiftCardLoading(false)
    }
  }

  function handleRemoveGiftCard() {
    setAppliedGiftCard(null)
    setGiftCardError(null)
    setGiftCardSuccess(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    const errors = {}
    if (!fullName.trim()) errors.fullName = 'Full name is required'
    if (!address.trim()) errors.address = 'Address is required'
    if (!city.trim()) errors.city = 'City is required'
    if (!phone.trim()) errors.phone = 'Phone number is required'
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setSubmitError(null)
      return
    }
    setFieldErrors({})
    setSubmitError(null)
    setSubmitting(true)
    try {
      const phonePart = phone2.trim() ? ` / ${phone2.trim()}` : ''
      const addressStr = `${fullName.trim()}, ${address.trim()}, ${city.trim()}, ${phone.trim()}${phonePart}`
      const orderData = {
        shippingAddress: addressStr,
        paymentMethod: 'card',
        shippingOption: selectedShipping,
      }
      if (appliedCoupon) orderData.couponCode = appliedCoupon.code
      if (appliedGiftCard) orderData.giftCardCode = appliedGiftCard.code

      const order = await createOrder(orderData)
      navigate('/order-confirmation', { state: { order } })
    } catch (err) {
      setSubmitError(err.message || 'Failed to create order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState>Loading checkout...</LoadingState>

  if (!cartItems || cartItems.length === 0) {
    return <EmptyState title="Your cart is empty" actionLabel="Continue shopping" actionLink="/women/shoes" />
  }

  const subtotal = costData ? costData.subtotal : cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const discount = costData ? costData.discount || 0 : 0
  const shippingCost = costData ? costData.shipping : 0
  const totalBeforeGiftCard = costData ? costData.totalBeforeGiftCard ?? costData.total : subtotal
  const total = costData ? costData.total : subtotal
  const giftCardApplied = costData?.giftCard?.applied || 0
  const giftCardRemaining = costData?.giftCard?.remainingBalance || 0

  return (
    <div id="parent">
      <SEOHead title="Checkout" description="Complete your purchase." noindex />
      <div id="contenu">
        <div className="panier_title">Checkout</div>

        {submitError && <div className="registration_error" role="alert">{submitError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '2', minWidth: '300px' }}>
              <div className="adv_title_menu_categories" style={{ marginTop: '1rem' }}>Shipping Address</div>

              <div style={{ marginBottom: '1rem' }}>
                <label htmlFor="checkout-fullname" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Full Name <span style={{ color: 'red' }}>*</span></label>
                <input id="checkout-fullname" type="text" value={fullName} onChange={(e) => { setFullName(e.target.value); if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: '' })) }}
                  style={{ width: '100%', padding: '8px', border: fieldErrors.fullName ? '1px solid #dc2626' : '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                  placeholder="Full Name" aria-required="true" aria-invalid={!!fieldErrors.fullName} aria-describedby={fieldErrors.fullName ? 'err-fullname' : undefined} />
                {fieldErrors.fullName && <div id="err-fullname" style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }} role="alert">{fieldErrors.fullName}</div>}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label htmlFor="checkout-address" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Address <span style={{ color: 'red' }}>*</span></label>
                <input id="checkout-address" type="text" value={address} onChange={(e) => { setAddress(e.target.value); if (fieldErrors.address) setFieldErrors(prev => ({ ...prev, address: '' })) }}
                  style={{ width: '100%', padding: '8px', border: fieldErrors.address ? '1px solid #dc2626' : '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                  placeholder="Street address" aria-required="true" aria-invalid={!!fieldErrors.address} aria-describedby={fieldErrors.address ? 'err-address' : undefined} />
                {fieldErrors.address && <div id="err-address" style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }} role="alert">{fieldErrors.address}</div>}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label htmlFor="checkout-city" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>City <span style={{ color: 'red' }}>*</span></label>
                <input id="checkout-city" type="text" value={city} onChange={(e) => { setCity(e.target.value); if (fieldErrors.city) setFieldErrors(prev => ({ ...prev, city: '' })) }}
                  style={{ width: '100%', padding: '8px', border: fieldErrors.city ? '1px solid #dc2626' : '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                  placeholder="City" aria-required="true" aria-invalid={!!fieldErrors.city} aria-describedby={fieldErrors.city ? 'err-city' : undefined} />
                {fieldErrors.city && <div id="err-city" style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }} role="alert">{fieldErrors.city}</div>}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label htmlFor="checkout-phone" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Phone Number <span style={{ color: 'red' }}>*</span></label>
                <input id="checkout-phone" type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); if (fieldErrors.phone) setFieldErrors(prev => ({ ...prev, phone: '' })) }}
                  style={{ width: '100%', padding: '8px', border: fieldErrors.phone ? '1px solid #dc2626' : '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                  placeholder="Phone number" aria-required="true" aria-invalid={!!fieldErrors.phone} aria-describedby={fieldErrors.phone ? 'err-phone' : undefined} />
                {fieldErrors.phone && <div id="err-phone" style={{ color: '#dc2626', fontSize: '12px', marginTop: '4px' }} role="alert">{fieldErrors.phone}</div>}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label htmlFor="checkout-phone2" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '14px' }}>Additional Phone Number</label>
                <input id="checkout-phone2" type="tel" value={phone2} onChange={(e) => setPhone2(e.target.value)}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                  placeholder="Additional phone number (optional)" />
              </div>

              <div className="adv_title_menu_categories" style={{ marginTop: '1.5rem' }}>Shipping Method</div>
              {shippingOptions.length === 0 ? (
                <div style={{ color: '#666', fontSize: '14px', padding: '0.5rem 0' }}>No shipping options available</div>
              ) : (
                shippingOptions.map(option => (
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
                ))
              )}

              <div className="adv_title_menu_categories" style={{ marginTop: '1.5rem' }}>Promo Code</div>
              {appliedCoupon ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '4px', fontSize: '14px', marginBottom: '1rem' }}>
                  <span style={{ flex: 1 }}>
                    <strong>{appliedCoupon.code}</strong>
                    {appliedCoupon.type === 'percentage' ? ` (${appliedCoupon.value}% off)` : ` ($${Number(appliedCoupon.value).toFixed(2)} off)`}
                  </span>
                  <button type="button" onClick={handleRemoveCoupon} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: '4px 8px', fontSize: '14px' }} aria-label="Remove coupon">Remove</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => { setCouponCode(e.target.value); if (couponError) setCouponError(null) }}
                    placeholder="Enter coupon code"
                    style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                    aria-label="Coupon code"
                    disabled={couponLoading}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleApplyCoupon() } }}
                  />
                  <button type="button" className="btn btn-noir" onClick={handleApplyCoupon} disabled={couponLoading || !couponCode.trim()} style={{ padding: '8px 16px', fontSize: '14px', opacity: couponLoading || !couponCode.trim() ? 0.6 : 1 }}>
                    {couponLoading ? 'Applying...' : 'Apply'}
                  </button>
                </div>
              )}
              {couponLoading && <div style={{ fontSize: '12px', color: '#666', marginBottom: '0.5rem' }}>Validating coupon...</div>}
              {couponSuccess && <div style={{ color: '#16a34a', fontSize: '13px', marginBottom: '0.5rem' }} role="status">{couponSuccess}</div>}
              {couponError && <div className="registration_error" style={{ marginBottom: '0.5rem' }} role="alert">{couponError}</div>}

              <div className="adv_title_menu_categories" style={{ marginTop: '1rem' }}>Gift Card</div>
              {appliedGiftCard ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: '#fefce8', border: '1px solid #fde047', borderRadius: '4px', fontSize: '14px', marginBottom: '1rem' }}>
                  <span style={{ flex: 1 }}>
                    <strong>Gift Card</strong> — {appliedGiftCard.code} (${Number(appliedGiftCard.balance).toFixed(2)} balance)
                  </span>
                  <button type="button" onClick={handleRemoveGiftCard} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: '4px 8px', fontSize: '14px' }} aria-label="Remove gift card">Remove</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <input
                    type="text"
                    value={giftCardCode}
                    onChange={(e) => { setGiftCardCode(e.target.value); if (giftCardError) setGiftCardError(null) }}
                    placeholder="Enter gift card code"
                    style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' }}
                    aria-label="Gift card code"
                    disabled={giftCardLoading}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleApplyGiftCard() } }}
                  />
                  <button type="button" className="btn btn-noir" onClick={handleApplyGiftCard} disabled={giftCardLoading || !giftCardCode.trim()} style={{ padding: '8px 16px', fontSize: '14px', opacity: giftCardLoading || !giftCardCode.trim() ? 0.6 : 1 }}>
                    {giftCardLoading ? 'Applying...' : 'Apply'}
                  </button>
                </div>
              )}
              {giftCardLoading && <div style={{ fontSize: '12px', color: '#666', marginBottom: '0.5rem' }}>Validating gift card...</div>}
              {giftCardSuccess && <div style={{ color: '#16a34a', fontSize: '13px', marginBottom: '0.5rem' }} role="status">{giftCardSuccess}</div>}
              {giftCardError && <div className="registration_error" style={{ marginBottom: '0.5rem' }} role="alert">{giftCardError}</div>}

            </div>

            <div style={{ flex: '1', minWidth: '250px', border: '1px solid #ccc', padding: '1rem', borderRadius: '4px', alignSelf: 'flex-start' }}>
              <div className="panier_title" style={{ fontSize: '16px', marginBottom: '1rem' }}>Order Summary</div>
              {cartItems.length === 0 ? (
                <div style={{ color: '#666', fontSize: '13px' }}>No items in cart</div>
              ) : (
                cartItems.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '0.25rem 0', borderBottom: '1px solid #eee' }}>
                    <span>{item.brandName} {item.name} x{item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '0.5rem 0', marginTop: '0.5rem' }}>
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '0.25rem 0', color: '#16a34a' }}>
                  <span>Discount {appliedCoupon && `(${appliedCoupon.code})`}</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '0.25rem 0' }}>
                <span>Shipping</span>
                <span>{shippingCost === 0 ? <span style={{ color: '#16a34a' }}>FREE</span> : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '0.25rem 0' }}>
                <span>Subtotal after discount</span>
                <span>${totalBeforeGiftCard.toFixed(2)}</span>
              </div>
              {appliedGiftCard && giftCardApplied > 0 && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '0.25rem 0', color: '#ca8a04' }}>
                    <span>Gift Card ({appliedGiftCard.code})</span>
                    <span>-${giftCardApplied.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '0.25rem 0', color: '#666' }}>
                    <span>Remaining gift card balance</span>
                    <span>${giftCardRemaining.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '0.25rem 0', color: '#666' }}>
                    <span>Amount still due</span>
                    <span>${Math.max(0, total).toFixed(2)}</span>
                  </div>
                </>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 'bold', padding: '0.75rem 0', borderTop: '2px solid #333', marginTop: '0.5rem' }}>
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <button
                type="submit"
                className="btn btn-rouge"
                disabled={submitting || !selectedShipping || cartItems.length === 0}
                style={{ width: '100%', marginTop: '1rem', padding: '0.75rem', fontSize: '16px', opacity: submitting ? 0.7 : 1, cursor: submitting ? 'wait' : 'pointer' }}
              >
                {submitting ? (
                  <span><span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>&#9696;</span> Processing...</span>
                ) : 'Place Order'}
              </button>
              {submitting && <div style={{ textAlign: 'center', fontSize: '12px', color: '#666', marginTop: '0.5rem' }}>Please do not close this page</div>}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CheckoutPage
