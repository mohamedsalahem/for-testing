import { Link } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { addToWishlist, removeWishlistItem } from '../api/wishlist'
import LazyImage from './LazyImage'

function ProductCard({ product }) {
  const { user, wishlist } = useApp()
  const dispatch = useAppDispatch()

  const hasDiscount = product.originalPrice && product.price < product.originalPrice
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null

  const isInWishlist = wishlist?.some((item) => item.id === product.id)

  async function handleWishlistToggle(e) {
    e.stopPropagation()
    try {
      if (user) {
        if (isInWishlist) {
          const wishlistItem = wishlist?.find((item) => item.id === product.id)
          const wishlistItemId = wishlistItem?.wishlistItemId
          if (wishlistItemId) {
            await removeWishlistItem(wishlistItemId)
          }
        } else {
          const result = await addToWishlist(product.id)
          dispatch({
            type: 'WISHLIST_TOGGLE',
            payload: { ...product, wishlistItemId: result?.id },
          })
          return
        }
      }
      dispatch({ type: 'WISHLIST_TOGGLE', payload: product })
    } catch (err) {
      console.error('Wishlist toggle failed:', err)
    }
  }

  return (
    <>
      {hasDiscount && (
        <div className="vignette_discount_rounded">
          -{discountPercent}<sup>%</sup>
        </div>
      )}
      <div className="dis_zoomInfo" id={`zoomInfo${product.id}`}>
        <Link
          to={`/products/${product.slug || product.id}`}
          onMouseUp={() => {}}
        >
          <LazyImage
            src={product.image}
            id={`zoom_product_img_${product.id}`}
            alt={`${product.brandName} ${product.name}`}
            className="lazyZoom"
          />
        </Link>
        <div
          id={`icon-coeur${product.id}`}
          className={isInWishlist ? 'active' : ''}
          onClick={handleWishlistToggle}
        >
          <i className={'icon-coeur' + (isInWishlist ? '-plein' : '')}></i><br />
          <span id={`save_${product.id}`}>Save</span>
        </div>
        <div id={`zoom_color_list${product.id}`} className="zoom_color_list"></div>
        <div>
          {product.isNew && <span className="dis_infoType nouveautes">New arrivals</span>}
          <div className="test-border"></div>
          <Link
            to={`/products/${product.slug || product.id}`}
            onClick={() => {}}
          >
            <span className="productlist_marque">{product.brandName}</span><br />
            <span className="productlist_name">{product.name}</span>
          </Link><br />
          <span className="productlist_prix" id={`product_zoom_price${product.id}`}>
            {hasDiscount && <s>USD/${product.originalPrice.toFixed(2)}</s>}
            <span>USD/${product.price.toFixed(2)}</span>
          </span>
        </div>
        <div id={`zoom_size_list${product.id}`} className="zoom_size_list">Available sizes</div>
      </div>
      <Link
        to={`/products/${product.slug || product.id}`}
        className="displayLinkImg"
        onMouseUp={() => {}}
      >
        <LazyImage
          src={product.image}
          alt={`${product.brandName} ${product.name}`}
          className="lazy dis_content_img_product"
        />
      </Link>
      <div className="content-vignette-bas">
        <div className="vignette-bas">
          <div className="dis_getProductVignette">
            {product.isNew && <span className="dis_infoType nouveautes">New arrivals</span>}
          </div>
          <Link
            to={`/products/${product.slug || product.id}`}
            onClick={() => {}}
          >
            <span className="productlist_marque">{product.brandName}</span><br />
            <span className="productlist_name">{product.name}</span>
          </Link><br />
          <span className="productlist_prix">
            {hasDiscount && <s>USD/${product.originalPrice.toFixed(2)}</s>}
            <span>USD/${product.price.toFixed(2)}</span>
          </span>
          {product.originCountry && (
            <span className="origine_country">ORIGIN {product.originCountry}</span>
          )}
          {product.isEco && (
            <div className="ecoresponsable">
              <i className="icon-eco"></i><span>ecofriendly</span>
            </div>
          )}
        </div>
        <div
          className={`vignette-bas-wishlist${isInWishlist ? ' active' : ''}`}
          id={`icon-coeur${product.id}`}
          onClick={handleWishlistToggle}
        >
          <i className={'icon-coeur' + (isInWishlist ? '-plein' : '')}></i>
        </div>
      </div>
    </>
  )
}

export default ProductCard
