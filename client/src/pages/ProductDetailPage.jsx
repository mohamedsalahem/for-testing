import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProductBySlug, getRelatedProducts } from '../api/products'
import { useApp, useAppDispatch } from '../context/AppContext'
import { addToCart as apiAddToCart } from '../api/cart'
import { addToWishlist, removeWishlistItem } from '../api/wishlist'
import LazyImage from '../components/LazyImage'
import DOMPurify from 'dompurify'

const PHOTO_LETTERS = ['A', 'B', 'C', 'D', 'E']

function ProductDetailPage({ product: propProduct }) {
  const { slug } = useParams()
  const dispatch = useAppDispatch()
  const { cart, wishlist, user } = useApp()

  const [product, setProduct] = useState(propProduct || null)
  const [loading, setLoading] = useState(!propProduct)
  const [error, setError] = useState(null)
  const [selectedSize, setSelectedSize] = useState(null)
  const [activeSlide, setActiveSlide] = useState(0)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [detailsOpen, setDetailsOpen] = useState({})
  const [actionError, setActionError] = useState(null)

  const swipeRef = useRef(null)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  const totalSlides = product
    ? PHOTO_LETTERS.filter(l => product['image_' + l]).length + (product.video ? 1 : 0)
    : 0

  useEffect(() => {
    if (propProduct) {
      setProduct(propProduct)
      setLoading(false)
      return
    }
    if (!slug) return
    setLoading(true)
    setError(null)
    getProductBySlug(slug)
      .then((data) => {
        setProduct(data)
        setSelectedSize(data.sizes?.[0] || null)
        return data
      })
      .then((data) => getRelatedProducts(data.id).then(setRelatedProducts).catch(() => {}))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [slug, propProduct])

  const handleAddToCart = useCallback(async () => {
    if (!product || !selectedSize) return
    setActionError(null)
    try {
      await apiAddToCart(product.id, selectedSize.name, null, 1)
      dispatch({
        type: 'CART_ADD',
        payload: {
          id: product.id + '-' + selectedSize.id,
          productId: product.id,
          name: product.name,
          brandName: product.brandName,
          price: product.price,
          image: product.image_A || product.image,
          size: selectedSize.name,
          sizeId: selectedSize.id,
        },
      })
    } catch (err) {
      setActionError(err.message || 'Failed to add item to cart')
    }
  }, [product, selectedSize, dispatch])

  const handleWishlistToggle = useCallback(async () => {
    if (!product) return
    setActionError(null)
    const productId = product.id
    const exists = wishlist.some((item) => item.id === productId)
    try {
      if (user) {
        if (exists) {
          const wishlistItem = wishlist.find((item) => item.id === productId)
          const wishlistItemId = wishlistItem?.wishlistItemId
          if (wishlistItemId) {
            await removeWishlistItem(wishlistItemId)
          }
        } else {
          const result = await addToWishlist(productId)
          dispatch({
            type: 'WISHLIST_TOGGLE',
            payload: {
              id: product.id,
              wishlistItemId: result?.id,
              name: product.name,
              brandName: product.brandName,
              price: product.price,
              image: product.image_A || product.image,
            },
          })
          return
        }
      }
      dispatch({
        type: 'WISHLIST_TOGGLE',
        payload: {
          id: product.id,
          name: product.name,
          brandName: product.brandName,
          price: product.price,
          image: product.image_A || product.image,
        },
      })
    } catch (err) {
      setActionError(err.message || 'Failed to update wishlist')
    }
  }, [product, wishlist, user, dispatch])

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].clientX
    const diff = touchStartX.current - touchEndX.current
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        setActiveSlide((prev) => Math.min(prev + 1, totalSlides - 1))
      } else {
        setActiveSlide((prev) => Math.max(prev - 1, 0))
      }
    }
  }

  const toggleDetail = (section) => {
    setDetailsOpen((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  if (loading) {
    return (
      <div className="prodcardInfos3" style={{ textAlign: 'center', padding: '2rem' }}>
        <div className="titreProd">Loading product...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="prodcardInfos3" style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
        <div className="titreProd">Error: {error}</div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="prodcardInfos3" style={{ textAlign: 'center', padding: '2rem' }}>
        <div className="titreProd">Product not found</div>
      </div>
    )
  }

  const hasDiscount = product.originalPrice && product.price < product.originalPrice
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null

  const isInWishlist = wishlist.some((item) => item.id === product.id)

  const photos = PHOTO_LETTERS.filter((l) => product['image_' + l])
  const hasVideo = !!product.video

  return (
    <>
      <div className="vignetteBigMobile">
        <input type="hidden" id="vignette_marketplace" value="" />
        <div
          className="dis_content_vignette_discount"
          style={{ display: hasDiscount ? 'block' : 'none' }}
        >
          <div className="vignette_discount_rounded">
            <div>
              -{discountPercent}<sup>%</sup>
            </div>
          </div>
        </div>
        <span id="product_vignette">
          {product.isNew && <span className="dis_infoType nouveautes">New arrivals</span>}
        </span>
      </div>

      <div
        id="photo_product_carousel"
        className="swipe"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        ref={swipeRef}
      >
        <div className="swipe-wrap" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
          {photos.map((letter, idx) => (
            <div id={'product_photo_' + (idx + 1)} key={letter} style={{ minWidth: '100%' }}>
              <LazyImage
                src={product['image_' + letter]}
                id={'productImage_' + letter}
                alt={product.name}
                className="thumb350"
              />
            </div>
          ))}
          {hasVideo && (
            <div id="product_photo_6">
              <video
                id="productVideo"
                style={{ width: '100%' }}
                autoPlay
                muted
                loop
                playsInline
              >
                <source src={product.video} type="video/mp4" />
              </video>
            </div>
          )}
        </div>
      </div>

      <div id="sliderCounter">
        <span>{activeSlide + 1}</span>/{totalSlides}
      </div>

      <div className="prodcardPhotoOptions">
        <div className="product_zoom">
          <i className="icon-zoom"></i>
        </div>
        <div
          id="favoris"
          className={'bt_rond_favoris' + (isInWishlist ? ' connecter' : '')}
          onClick={handleWishlistToggle}
        >
          <div>
            <i className={'icon-coeur' + (isInWishlist ? '-plein' : '')}></i>
          </div>
        </div>
        <div className="share">
          <i className="icon-partager2"></i>
        </div>
      </div>

      <div className="naviguation">
        <div
          id="gauche"
          onClick={() => setActiveSlide((prev) => Math.max(prev - 1, 0))}
        >
          <i className="icon-flecheGauche"></i>
        </div>
        <div
          id="droite"
          onClick={() => setActiveSlide((prev) => Math.min(prev + 1, totalSlides - 1))}
        >
          <i className="icon-flecheDroite"></i>
        </div>
      </div>

      <div className="prodcardInfos3">
        <div className="titreProd">
          <div className="product_info">
            <b>{product.brandName}</b>
            <br />
            {product.name} - <i>{product.color}</i>
            <div id="avis"></div>
            <div className="price_red" id="product_price_div">
              <span className="product_price_span">
                {hasDiscount && <s>USD/${Number(product.originalPrice).toFixed(2)}</s>}
                <span>USD/${Number(product.price).toFixed(2)}</span>
              </span>
            </div>
          </div>
          <div className="logo_marque">
            <Link to={'/brands/' + (product.brandSlug || encodeURIComponent(product.brandName))}>
              <img
                src={product.brandLogo || '/images/fallback.png'}
                border="0"
                alt={product.brandName}
              />
            </Link>
          </div>
        </div>
      </div>

      <div className="prodcardBase">
        <form id="form_prodcard" name="cart_quantity">
          <div className="sizeList_container">
            <div className="sizeList_title">Size {product.sizeType || 'EU'}</div>
            <div className="sizeList_selected" onClick={() => {/* expand */}}>
              <div>
                {selectedSize ? (
                  <>
                    <div className="size_name">{selectedSize.name}</div>
                    <div className="size_infos">
                      <span></span>
                      <span> {selectedSize.inStock ? 'in stock' : 'out of stock'}</span>
                    </div>
                  </>
                ) : (
                  <div className="size_name">Select a size</div>
                )}
              </div>
              <i className="icon-flecheBas"></i>
            </div>
            <div className="sizeList_mask"></div>
            <ul className="sizeList" id="display_size_id">
              {(product.sizes || []).map((size) => (
                <li
                  key={size.id}
                  data-orderby={size.orderby || 0}
                  className={selectedSize?.id === size.id ? 'selected' : ''}
                  onClick={() => setSelectedSize(size)}
                >
                  <input
                    type="radio"
                    name="size"
                    value={size.id}
                    checked={selectedSize?.id === size.id}
                    readOnly
                  />
                  <div className="size_name">{size.name}</div>
                  <div className="size_infos">
                    <span></span>
                    <span> {size.inStock ? 'in stock' : 'out of stock'}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {product.sizeAdvice && (
            <div className="product-type">
              <span id="products_info_pointure2">{product.sizeAdvice}</span>
            </div>
          )}

          <div className="buttonAdd2Cart_buttonAdd2Fav">
            <button
              type="button"
              id="bt_ok"
              className="bt_black"
              onClick={handleAddToCart}
              disabled={!selectedSize}
            >
              <i className="icon-panier"></i>&nbsp;&nbsp;Add to shopping bag
            </button>
          </div>
          {actionError && <div style={{ color: '#c30040', fontSize: '13px', marginTop: '0.5rem' }}>{actionError}</div>}
        </form>

        <div style={{ display: 'none' }} id="expedition_time_div"></div>
        <div className="paymentsAndShippingslogos"></div>

        {(product.otherColors || []).length > 0 && (
          <div className="couleurs2">
            <div id="other_color_prodcard">
              <span className="prodcardOtherInfosTitle">
                <h2 className="seo_hn_tag">Other colours available :</h2>
              </span>
              <div className="scroll-colors">
                <div className="content_listImageSmall">
                  {product.otherColors.map((color, idx) => (
                    <div className="listImageSmall" key={idx}>
                      <Link to={'/products/' + (color.slug || color.id)}>
                        <LazyImage
                          src={color.image}
                          alt={color.name}
                        />
                      </Link>
                      {color.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div id="content_plus_prodcard" className="prodcardInfosUtiles">
          {product.description && (
            <div className="textes_details">
              <div
                className="section_title"
                onClick={() => toggleDetail('description')}
              >
                Description
                <i
                  className={
                    'icon-fleche' + (detailsOpen.description ? 'Haut' : 'Bas')
                  }
                ></i>
              </div>
              {detailsOpen.description && (
                <div
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(product.description) }}
                />
              )}
            </div>
          )}

          {product.sizeAdvice && (
            <div className="textes_details">
              <div
                className="section_title"
                onClick={() => toggleDetail('advice')}
              >
                Advice
                <i
                  className={
                    'icon-fleche' + (detailsOpen.advice ? 'Haut' : 'Bas')
                  }
                ></i>
              </div>
              {detailsOpen.advice && (
                <span id="products_info_pointure">{product.sizeAdvice}</span>
              )}
            </div>
          )}

          {product.dimensions && (
            <div className="textes_details" id="products_info_dimension_div">
              <div
                className="section_title"
                onClick={() => toggleDetail('dimensions')}
              >
                Dimensions
                <i
                  className={
                    'icon-fleche' + (detailsOpen.dimensions ? 'Haut' : 'Bas')
                  }
                ></i>
              </div>
              {detailsOpen.dimensions && (
                <span
                  id="products_info_dimension"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(product.dimensions) }}
                />
              )}
            </div>
          )}

          {product.composition && (
            <div className="textes_details" id="products_info_picto_div">
              <div
                className="productDescriptionTitle section_title"
                onClick={() => toggleDetail('information')}
              >
                Information
                <i
                  className={
                    'icon-fleche' + (detailsOpen.information ? 'Haut' : 'Bas')
                  }
                ></i>
              </div>
              {detailsOpen.information && (
                <span
                  id="products_info_picto"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(product.composition) }}
                />
              )}
            </div>
          )}

          <div className="textes_details">
            <div className="section_title">Spartoo product reference</div>
            <span id="products_info_refspartoo">{product.id}</span>
          </div>

          <div className="ref_produit">
            <b>Product reference:</b>{' '}
            <span id="products_image_refspartoo">{product.id}</span>
          </div>
        </div>

        <div className="filArianeMobile">
          {(product.breadcrumbs || []).map((crumb, idx) => (
            <span key={idx}>
              {idx > 0 && <i className="icon-flecheDroite"></i>}
              <Link to={crumb.url || '#'}>{crumb.name}</Link>
            </span>
          ))}
        </div>
      </div>

      {(product.completeTheLook || []).length > 0 && (
        <div id="products_comp">
          <span className="section_title">Don't miss out!</span>
          <p className="products_comp_text">
            To complement your look, Spartoo stylists recommend
          </p>
          <div className="produitComp">
            {product.completeTheLook.map((item, idx) => (
              <div key={idx}>
                <div className="produitComp-article">
                  <div className="produitComp-img">
                    <LazyImage src={item.image} alt={item.name} />
                    {item.discountPercent && (
                      <div className="vignette_discount_rounded">
                        <div>
                          <span>-{item.discountPercent}</span>
                          <sup>%</sup>
                        </div>
                      </div>
                    )}
                  </div>
                  {item.sizes && (
                    <div className="produitComp-taille">
                      <select>
                        {item.sizes.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="produitComp-nom">
                    <p>{item.brandName} </p>
                    {item.name}
                    <p>
                      {item.originalPrice && (
                        <s>USD/${Number(item.originalPrice).toFixed(2)}</s>
                      )}
                      <span>USD/${Number(item.price).toFixed(2)}</span>
                    </p>
                  </div>
                  {item.offer && (
                    <div className="produitComp-offre">
                      <p>{item.offer}</p>
                    </div>
                  )}
                </div>
                {idx < product.completeTheLook.length - 1 && (
                  <div className="produitComp-plus">+</div>
                )}
              </div>
            ))}
            <div className="compTotalPrice">
              <div className="produitComp-prix">
                <span className="price1">
                  Total look ={' '}
                  {product.completeTheLookTotalOriginal && (
                    <s>
                      USD/
                      {Number(product.completeTheLookTotalOriginal).toFixed(2)}
                    </s>
                  )}{' '}
                  USD/
                  {Number(
                    product.completeTheLookTotal || product.price
                  ).toFixed(2)}
                </span>
              </div>
              <button
                type="button"
                className="produitComp-btn bt_black"
                onClick={handleAddToCart}
              >
                <i className="icon-panier"></i>
                <p>Add to shopping bag</p>
              </button>
            </div>
          </div>
        </div>
      )}

      {relatedProducts.length > 0 && (
        <div className="couleurs2">
          <div className="prodcardOtherInfosTitle">Similar products</div>
          <div className="home_carousel">
            <div className="carousel">
              {relatedProducts.map((rp) => (
                <div key={rp.id}>
                  <Link
                    to={'/products/' + (rp.slug || rp.id)}
                    className=""
                  >
                    <picture>
                      <LazyImage
                        src={rp.image_A || rp.image}
                        alt={rp.name}
                      />
                    </picture>
                  </Link>
                  <Link
                    to={'/products/' + (rp.slug || rp.id)}
                    className="carousel_info brand"
                  >
                    {rp.brandName}
                  </Link>
                  <Link
                    to={'/products/' + (rp.slug || rp.id)}
                    className="carousel_info"
                  >
                    {rp.name}
                  </Link>
                  <Link
                    to={'/products/' + (rp.slug || rp.id)}
                    className="carousel_info prix"
                  >
                    {rp.originalPrice && (
                      <s>
                        USD/{Number(rp.originalPrice).toFixed(2)}
                      </s>
                    )}
                    <span>USD/{Number(rp.price).toFixed(2)}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ProductDetailPage
