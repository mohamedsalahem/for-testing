import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { getWishlist, removeWishlistItem } from '../api/wishlist'
import ProductCard from '../components/ProductCard'

function WishlistPage() {
  const { user, wishlist } = useApp()
  const dispatch = useAppDispatch()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) return
    setLoading(true)
    getWishlist()
      .then((data) => {
        const raw = Array.isArray(data) ? data : []
        const items = raw.map((item) => ({
          id: item.productId || item.id,
          productId: item.productId,
          wishlistItemId: item.id,
          name: item.product?.name || '',
          brandName: item.product?.brandName || '',
          price: item.product?.price || 0,
          originalPrice: item.product?.originalPrice || null,
          image: item.product?.image || '',
          slug: item.product?.slug || '',
          isNew: item.product?.isNew || false,
          isEco: item.product?.isEco || false,
          originCountry: item.product?.originCountry || '',
        }))
        dispatch({ type: 'SET_WISHLIST', payload: items })
      })
      .catch((err) => console.error('Failed to load wishlist:', err))
      .finally(() => setLoading(false))
  }, [user, dispatch])

  async function handleRemove(product) {
    try {
      if (user) {
        await removeWishlistItem(product.wishlistItemId || product.productId || product.id)
      }
      dispatch({ type: 'WISHLIST_TOGGLE', payload: product })
    } catch (err) {
      console.error('Failed to remove wishlist item:', err)
    }
  }

  if (!wishlist || wishlist.length === 0) {
    return (
      <div id="content">
        <div id="wishlist">
          <div id="wish_title">
            <h1><i className="icon-coeur"></i>&nbsp;My favourites</h1>
            {loading ? (
              <p>Loading...</p>
            ) : (
              <p>Your favourites list is empty.</p>
            )}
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
                onClick={() => handleRemove(product)}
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
