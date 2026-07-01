import { Link } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { addToWishlist, removeWishlistItem } from '../api/wishlist'
import LazyImage from './LazyImage'
import { optimizeCloudinaryUrl } from '../utils/cloudinary'

function ProductCard({ product }) {
  const { user, wishlist } = useApp()
  const dispatch = useAppDispatch()

  const hasDiscount = product.originalPrice && product.price < product.originalPrice
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null

  const isInWishlist = wishlist?.some((item) => item.productId === product.id)

  const isOutlet = product.onSale || (product.compareAtPrice && product.compareAtPrice > product.price)
  const isExclusive = product.category === 'exclusives'

  const sizes = product.size ? product.size.split(',').filter(Boolean) : []

  const colors = product.color ? product.color.split(',').filter(Boolean) : []

  async function handleWishlistToggle(e) {
    e.stopPropagation()
    try {
      if (user) {
        if (isInWishlist) {
          const wishlistItem = wishlist?.find((item) => item.productId === product.id)
          const wishlistItemId = wishlistItem?.wishlistItemId
          if (wishlistItemId) {
            await removeWishlistItem(wishlistItemId)
          }
        } else {
          const result = await addToWishlist(product.id)
          dispatch({
            type: 'WISHLIST_TOGGLE',
            payload: { ...product, productId: product.id, wishlistItemId: result?.id },
          })
          return
        }
      }
      dispatch({ type: 'WISHLIST_TOGGLE', payload: { ...product, productId: product.id } })
    } catch (err) {
      console.error('Wishlist toggle failed:', err)
    }
  }

  return (
    <div name="global_products" className="dis_content_img display_product3" id={`global_products${product.id}`}>
      {hasDiscount && (
        <div className="vignette_discount_rounded">
          -{discountPercent}<sup>%</sup>
        </div>
      )}
      <div className="dis_zoomInfo" id={`zoomInfo${product.id}`}>
        <Link to={`/products/${product.slug || product.id}`}>
          <LazyImage
            src={product.image}
            id={`zoom_product_img_${product.id}`}
            alt={`${product.brandName} ${product.name}`}
            className="lazyZoom"
            width="313"
            height="400"
          />
        </Link>
        <div
          id={`icon-coeur${product.id}`}
          className={isInWishlist ? 'active' : ''}
          onClick={handleWishlistToggle}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleWishlistToggle(e) } }}
          role="button"
          tabIndex={0}
          aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={isInWishlist}
        >
          <i className={'icon-coeur' + (isInWishlist ? '-plein' : '')}></i><br />
          <span id={`save_${product.id}`}>Save</span>
        </div>
        <div id={`zoom_color_list${product.id}`} className="zoom_color_list">
          {colors.map((c, i) => (
            <div key={i}><img className="" src={optimizeCloudinaryUrl(product.image, 30)} alt={c} width="30" height="30" loading="lazy" /></div>
          ))}
        </div>
        <div>
          {isExclusive && <span className="dis_infoType">Exclusives</span>}
          {product.isNew && <span className="dis_infoType nouveautes">New arrivals</span>}
          {isOutlet && <span className="dis_infoDiscountType">Outlet</span>}
          <div className="test-border"></div>
          <Link to={`/products/${product.slug || product.id}`}>
            <span className="productlist_marque">{product.brandName}</span><br />
            <span className="productlist_name">{product.name}</span>
          </Link><br />
          <span className="productlist_prix" id={`product_zoom_price${product.id}`}>
            {hasDiscount && <s>${product.originalPrice.toFixed(2)}</s>}
            <span>${product.price.toFixed(2)}</span>
          </span>
        </div>
        <div id={`zoom_size_list${product.id}`} className="zoom_size_list">
          {sizes.length > 0 ? (
            <>
              <span>Available sizes</span>
              {sizes.map((s, i) => (
                <Link key={i} to={`/products/${product.slug || product.id}?size=${s}`}>EUR: {s}</Link>
              ))}
            </>
          ) : (
            'Available sizes'
          )}
        </div>
      </div>
      <Link
        to={`/products/${product.slug || product.id}`}
        className="displayLinkImg"
        style={{ display: 'block' }}
      >
        <LazyImage
          src={product.image}
          alt={`${product.brandName} ${product.name}`}
          className="lazy dis_content_img_product"
          width="313"
          height="400"
        />
      </Link>
      <div className="content-vignette-bas">
        <div className="vignette-bas">
          <div className="dis_getProductVignette">
            {isExclusive && <span className="dis_infoType">Exclusives</span>}
            {product.isNew && <span className="dis_infoType nouveautes">New arrivals</span>}
            {isOutlet && <span className="dis_infoDiscountType">Outlet</span>}
          </div>
          <Link to={`/products/${product.slug || product.id}`}>
            <span className="productlist_marque">{product.brandName}</span><br />
            <span className="productlist_name">{product.name}</span>
          </Link><br />
          <span className="productlist_prix">
            {hasDiscount && <s>${product.originalPrice.toFixed(2)}</s>}
            <span>${product.price.toFixed(2)}</span>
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
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleWishlistToggle(e) } }}
          role="button"
          tabIndex={0}
          aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={isInWishlist}
        >
          <i className={'icon-coeur' + (isInWishlist ? '-plein' : '')}></i>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
