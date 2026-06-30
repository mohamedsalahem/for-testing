import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { getCart, updateCartItem, removeCartItem } from '../api/cart'
import { calculateCheckout } from '../api/checkout'
import LastViewedCarousel from '../components/LastViewedCarousel'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { optimizeCloudinaryUrl } from '../utils/cloudinary'
import { SEOHead } from '../components/SEOHead'

function CartPage() {
  const { user } = useApp()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(null)
  const [cartError, setCartError] = useState(null)
  const [costData, setCostData] = useState(null)

  const fetchCart = useCallback(async () => {
    try {
      setFetchError(null)
      const data = await getCart()
      const cartItems = (data.CartItem || []).map((item) => ({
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
      setItems(cartItems)
      dispatch({ type: 'SET_CART', payload: cartItems })
    } catch (err) {
      setFetchError(err.message || 'Failed to load cart')
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [dispatch])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  useEffect(() => {
    if (items.length > 0) {
      calculateCheckout({ shippingOption: 'standard' })
        .then(data => setCostData(data))
        .catch(() => setCostData(null))
    } else {
      setCostData(null)
    }
  }, [items])

  async function handleRemove(id) {
    setCartError(null)
    const prev = items
    const next = items.filter((i) => i.id !== id)
    setItems(next)
    dispatch({ type: 'SET_CART', payload: next })
    try {
      await removeCartItem(id)
    } catch (err) {
      setItems(prev)
      dispatch({ type: 'SET_CART', payload: prev })
      setCartError(err.message || 'Failed to remove item')
    }
  }

  async function handleQuantity(item, change) {
    const newQty = Math.max(1, item.quantity + change)
    setCartError(null)
    const prev = items
    const next = items.map((i) => i.id === item.id ? { ...i, quantity: newQty } : i)
    setItems(next)
    dispatch({ type: 'SET_CART', payload: next })
    try {
      await updateCartItem(item.id, newQty)
    } catch (err) {
      setItems(prev)
      dispatch({ type: 'SET_CART', payload: prev })
      setCartError(err.message || 'Failed to update quantity')
    }
  }

  function handleCheckout() {
    if (!user) {
      navigate('/login?redirect=%2Fcheckout')
      return
    }
    navigate('/checkout')
  }

  if (fetchError) return <ErrorState message={fetchError} onRetry={fetchCart} />

  if (loading) {
    return (
      <div id="parent">
        <SEOHead title="Shopping Cart" description="Review your shopping cart and proceed to checkout." noindex />
        <div id="contenu">
          <div id="contentTop">
            <h1>Shopping Bag</h1>
          </div>
          <LoadingState>Loading your shopping bag...</LoadingState>
        </div>
      </div>
    )
  }

  if (!items || items.length === 0) {
    return (
      <div id="parent">
        <SEOHead title="Shopping Cart" description="Review your shopping cart and proceed to checkout." noindex />
        <div id="emptyCart">
          <div className="panier_title"> Your shopping bag is empty </div>
          <p>Did you already have something in your shopping bag ? <Link to={user ? '/account' : '/login?redirect=%2Fcart'}>Sign in</Link> to see.</p>
          <p>
            Your shopping bag is here to serve you. Help it do it's job: fill it up with{' '}
            <Link to="/women/shoes">shoes</Link>, <Link to="/women/bags">handbags</Link>,{' '}
            <Link to="/women/clothing">clothing</Link>, or even{' '}
            <Link to="/women/accessories">fashion accessories</Link>.<br />
            Continue shopping on Family Spirit and check out our{' '}
            <Link to="/clearance">clearance items</Link>, discover our{' '}
            <Link to="/women/shoes">new arrivals</Link> or make your choice from among more than{' '}
            <Link to="/brands">5000 brands</Link>.
          </p>
          <div>
            <Link className="btn btn-small btn-noir" to="/exclusives">
              <i className="icon-flecheGauche"></i>Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const delivery = costData ? costData.shipping : 0
  const total = costData ? costData.total : subtotal

  return (
    <div id="parent">
      <SEOHead title="Shopping Cart" description="Review your shopping cart and proceed to checkout." noindex />

      <div className="panier_fast_checkout hide4desktop">
        <i className="icon-panier"></i>
        <div className="panier_fast_checkout_total">
          <b>Total: </b><br />
          ${total.toFixed(2)}
        </div>
        <div className="panier_button_checkout" onClick={handleCheckout}>
          Set and order <i className="icon-flecheDroite"></i>
        </div>
      </div>

      <div className="panier_container">
        <div className="panier_content">
          <div className="panier_title hide4mobile">
            Shopping bag
          </div>

          {cartError && <p style={{ color: 'red', textAlign: 'center' }}>{cartError}</p>}

          {items.map((item) => (
            <div key={item.id} className="panier_line">
              <div className="panier_product_suppr">
                <i className="icon-annuler" onClick={() => handleRemove(item.id)}></i>
                <span className="panier_product_suppr_text">Delete</span>
              </div>
              <div className="panier_product_description">
                <div className="panier_product">
                  <Link to={'/products/' + item.productId}>
                    <img src={optimizeCloudinaryUrl(item.image, 150)} alt={item.name} />
                  </Link>
                  <div className="panier_product_modifs">
                    <div className="panier_product_modif">
                      <a className="add-to-wish" href="#"
                        onClick={(e) => { e.preventDefault() }}>
                        <i className="icon-coeur"></i> Favourites
                      </a>
                    </div>
                  </div>
                </div>
                <div className="panier_product_description_infos">
                  <div style={{ cursor: 'pointer' }} onClick={() => navigate('/products/' + item.productId)}>
                    {item.brandName}
                  </div>
                  <div style={{ cursor: 'pointer' }} onClick={() => navigate('/products/' + item.productId)}>
                    {item.name}{item.color ? ' - ' + item.color : ''}
                  </div>
                  <div>
                    Size: {item.size}
                  </div>
                  <div className="panier_product_quantity">
                    Quantity{' '}
                    <span className="panier_product_adjust_quantity">
                      {item.quantity}
                      <div>
                        {item.quantity > 1 && (
                          <span onClick={() => handleQuantity(item, -1)}>
                            <i className="icon-moins"></i>
                          </span>
                        )}
                        <span onClick={() => handleQuantity(item, 1)}>
                          <i className="icon-plus"></i>
                        </span>
                      </div>
                    </span>
                  </div>
                  <div className="panier_product_discount">
                    <div>${item.price.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="content-infos-offres">
            <div className="panier-infos-offres">
              <div className="part-left"><i className="icon-chequeCadeau"></i></div>
              <div className="part-middle">
                <div className="panier-infos-title">Gift wrap</div>
                <p>Enjoy our gift wrapping service</p>
              </div>
              <div className="part-right">
                <p>2,99 €</p>
                <button type="button" className="btn-part-right">Add to shopping bag</button>
              </div>
            </div>
          </div>
        </div>

        <div className="panier_payment">
          <div className="panier_livraison">
            <div id="panierShippingPrice">
              <div className="total">Delivery  :  ${delivery.toFixed(2)}</div>
            </div>
          </div>
          <div className="panier_product_total">
            <div>Total: </div>
            <div className="panier_product_special_price"> ${total.toFixed(2)}</div>
          </div>
          <div className="panier_buttons">
            <div className="panier_button_checkout" onClick={handleCheckout}>
              Set and order
              <i className="icon-flecheDroite"></i>
            </div>
            <div className="panier_button_continue" onClick={() => navigate('/exclusives')}>
              <i className="icon-flecheGauche"></i>Continue Shopping
            </div>
            <div className="panier_paymentsAndShippingslogos"></div>
          </div>
          <div className="panier_engagements">
            <div className="engagementsTitle">Our commitments</div>
            <div className="engagement"><i className="icon-livraisonGratuite"></i><div className="engagement_txt">fast&nbsp;delivery*<br /><p></p></div></div>
            <div className="engagement"><i className="icon-retourGratuit"></i><div className="engagement_txt">free &nbsp;returns*<br /><p>for up to 30 days</p></div></div>
            <div className="engagement"><i className="icon-satisfaitOuRembourse"></i><div className="engagement_txt">Money back guarantee</div></div>
            <div className="engagement"><i className="icon-cadenas"></i><div className="engagement_txt">Secure payment</div></div>
            <div className="engagement"><i className="icon-cochon"></i><div className="engagement_txt">Your loyalty rewarded </div></div>
            <div className="engagement"><i className="icon-aide"></i><div className="engagement_txt">Need help <p>{import.meta.env.VITE_HELP_PHONE}</p></div></div>
          </div>
        </div>
      </div>

      <div className="panier_bottom_content">
        <div className="marketing_module_title_panier">You may also like</div>
        <LastViewedCarousel />
      </div>
    </div>
  )
}

export default CartPage
