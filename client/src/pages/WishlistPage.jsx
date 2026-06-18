import { Link } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import ProductCard from '../components/ProductCard'

function WishlistPage() {
  const { wishlist } = useApp()
  const dispatch = useAppDispatch()

  if (!wishlist || wishlist.length === 0) {
    return (
      <div id="content">
        <div id="wishlist">
          <div id="wish_title">
            <h1><i className="icon-coeur"></i>&nbsp;My favourites</h1>
            <p>Your favourites list is empty.</p>
            <button onClick={() => window.location.href = '/exclusives'} id="continue_achat" className="btn btn-small btn-noir">
              <span><i className="icon-flecheGauche"></i></span><p>Continue shopping</p>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div id="content">
      <div id="wishlist">
        <div id="wish_title">
          <h1><i className="icon-coeur"></i>&nbsp;My favourites</h1>
          <p>Thanks to your personalised space "MY FAVOURITES", save all your favourite products on a single page.</p>
          <button onClick={() => window.location.href = '/exclusives'} id="continue_achat" className="btn btn-small btn-noir">
            <span><i className="icon-flecheGauche"></i></span><p>Continue shopping</p>
          </button>
        </div>
        <div className="productsList">
          {wishlist.map((product) => (
            <div key={product.id} name="global_products" className="dis_content_img display_product3">
              <ProductCard product={product} />
              <button
                className="btn_remove_wishlist"
                onClick={() => dispatch({ type: 'WISHLIST_TOGGLE', payload: product })}
              >
                <i className="icon-poubelle"></i> Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default WishlistPage
