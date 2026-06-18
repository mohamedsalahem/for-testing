import { Link } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'

function CartPage() {
  const { cart } = useApp()
  const dispatch = useAppDispatch()

  if (!cart || cart.length === 0) {
    return (
      <div id="emptyCart">
        <div className="panier_title"> Your shopping bag is empty </div>
        <p>Did you already have something in your shopping bag ? <Link to="/account">Sign in</Link> to see.</p>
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

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const total = subtotal

  function handleQuantity(item, change) {
    const newQty = Math.max(1, item.quantity + change)
    dispatch({ type: 'CART_UPDATE_QUANTITY', payload: { id: item.id, quantity: newQty } })
  }

  function handleRemove(id) {
    dispatch({ type: 'CART_REMOVE', payload: id })
  }

  return (
    <div id="parent">
    <div id="contenu" className="panier_contenu">
      <div className="panier_title">My Shopping Bag ({cart.length} item{cart.length > 1 ? 's' : ''})</div>

      <div id="panier_content">
        <div id="panier_gauche">
          {cart.map((item) => (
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
          <button className="btn btn-rouge btn_checkout">Proceed to Checkout</button>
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
