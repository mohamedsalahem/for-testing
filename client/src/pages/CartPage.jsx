import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { getCart, updateCartItem, removeCartItem } from '../api/cart'

function CartPage() {
  const { user } = useApp()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [cartError, setCartError] = useState(null)

  const fetchCart = useCallback(async () => {
    try {
      const data = await getCart()
      const cartItems = (data.CartItem || []).map(item => ({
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
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [dispatch])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  async function handleQuantity(item, change) {
    const newQty = Math.max(1, item.quantity + change)
    try {
      setCartError(null)
      await updateCartItem(item.id, newQty)
      await fetchCart()
    } catch (err) {
      setCartError(err.message || 'Failed to update quantity')
    }
  }

  async function handleRemove(id) {
    try {
      setCartError(null)
      await removeCartItem(id)
      await fetchCart()
    } catch (err) {
      setCartError(err.message || 'Failed to remove item')
    }
  }

  function handleCheckout() {
    if (!user) {
      navigate('/login?redirect=%2Fcart')
      return
    }
    if (!items || items.length === 0) {
      return
    }
    navigate('/checkout')
  }

  if (loading) {
    return (
      <div id="contentTop">
        <h1>Shopping Bag</h1>
      </div>
    )
  }

  if (!items || items.length === 0) {
    return (
      <div id="emptyCart">
        <div className="panier_title"> Your shopping bag is empty </div>
        <p>Did you already have something in your shopping bag ? <Link to={user ? '/account' : '/login?redirect=%2Fcart'}>Sign in</Link> to see.</p>
        <p>
          Your shopping bag is here to serve you. Help it do it's job: fill it up with <Link to="/women/shoes">shoes</Link>, <Link to="/women/bags">handbags</Link>, <Link to="/women/clothing">clothing</Link>, or even <Link to="/women/accessories">fashion accessories</Link>.<br />
          Continue shopping on Family Spirit and check out our <Link to="/clearance">clearance items</Link>, discover our <Link to="/women/shoes">new arrivals</Link> or make your choice from among more than <Link to="/brands">5000 brands</Link>.
        </p>
        <div>
          <Link className="btn btn-small btn-noir" to="/exclusives"><i className="icon-flecheGauche"></i>Continue Shopping</Link>
        </div>
      </div>
    )
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const total = subtotal

  return (
    <div id="parent">
    <div id="contenu" className="panier_contenu">
      <div className="panier_title">My Shopping Bag ({items.length} item{items.length > 1 ? 's' : ''})</div>

      {cartError && <div style={{ color: '#c30040', padding: '0.5rem 0' }}>{cartError}</div>}

      <div id="panier_content">
        <div id="panier_gauche">
          {items.map((item) => (
            <div key={item.id} className="panier_product_line">
              <div className="panier_product_img">
                <img src={item.image} alt={item.name} />
              </div>
              <div className="panier_product_info">
                <div className="panier_product_brand">{item.brandName}</div>
                <div className="panier_product_name">{item.name}</div>
                {item.size && <div className="panier_product_size">Size: {item.size}</div>}
                {item.color && <div className="panier_product_color">Color: {item.color}</div>}
              </div>
              <div className="panier_product_quantity">
                <button onClick={() => handleQuantity(item, -1)} className="btn_qty_minus">-</button>
                <span className="qty_value">{item.quantity}</span>
                <button onClick={() => handleQuantity(item, 1)} className="btn_qty_plus">+</button>
              </div>
              <div className="panier_product_price">USD/${(item.price * item.quantity).toFixed(2)}</div>
              <div className="panier_product_remove">
                <button onClick={() => handleRemove(item.id)} className="btn_remove"><i className="icon-poubelle"></i></button>
              </div>
            </div>
          ))}
        </div>

        <div id="panier_droit" className="panier_summary">
          <div className="panier_summary_line">
            <span>Subtotal</span>
            <span>USD/${subtotal.toFixed(2)}</span>
          </div>
          <div className="panier_summary_line">
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>
          <div className="panier_summary_promo">
            <input type="text" placeholder="Promo code" className="promo_input" />
            <button className="btn btn-small btn-noir">Apply</button>
          </div>
          <div className="panier_summary_total">
            <span>Total</span>
            <span>USD/${total.toFixed(2)}</span>
          </div>
          <button className="btn btn-rouge btn_checkout" onClick={handleCheckout}>Proceed to Checkout</button>
        </div>
      </div>

      <div className="panier_bottom_content">
        <div className="marketing_module_title_panier">You may also like</div>
      </div>
    </div>
    </div>
  )
}

export default CartPage
