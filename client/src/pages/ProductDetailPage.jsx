import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getProductBySlug, getRelatedProducts } from '../api/products'
import { useApp, useAppDispatch } from '../context/AppContext'
import { addToCart as apiAddToCart } from '../api/cart'
import { addToWishlist, removeWishlistItem } from '../api/wishlist'
import { recordProductView } from '../api/products'
import LastViewedCarousel from '../components/LastViewedCarousel'
import LazyImage from '../components/LazyImage'
import { SEOHead } from '../components/SEOHead'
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
  const [activePhoto, setActivePhoto] = useState('A')
  const [relatedProducts, setRelatedProducts] = useState([])
  const [detailsOpen, setDetailsOpen] = useState({})
  const [actionError, setActionError] = useState(null)
  const [actionSuccess, setActionSuccess] = useState(null)
  const [sizeListOpen, setSizeListOpen] = useState(false)

  const totalSlides = product
    ? PHOTO_LETTERS.filter(l => product['image_' + l]).length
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

  useEffect(() => {
    if (product && user) {
      recordProductView(product.id).catch(() => {})
    }
  }, [product, user])

  useEffect(() => {
    setSizeListOpen(false)
  }, [product?.id])

  useEffect(() => {
    if (!sizeListOpen) return
    function handleClick(e) {
      if (!e.target.closest('.sizeList_container')) {
        setSizeListOpen(false)
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [sizeListOpen])

  const handleAddToCart = useCallback(async () => {
    if (!product || !selectedSize) return
    setActionError(null)
    setActionSuccess('Product added to your shopping bag')
    setTimeout(() => setActionSuccess(null), 2000)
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
      setActionSuccess(null)
      setActionError(err.message || 'Failed to add item to cart')
    }
  }, [product, selectedSize, dispatch])

  const handleWishlistToggle = useCallback(async () => {
    if (!product) return
    setActionError(null)
    setActionSuccess(null)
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

  const navigate = useNavigate()

  const replaceImage = useCallback((letter) => {
    setActivePhoto(letter)
  }, [])

  const toggleDetail = (section) => {
    setDetailsOpen((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  if (loading) {
    return (
      <div id="contenu">
        <div id="content_prodcard">
          <div className="prodcardBase" style={{ textAlign: 'center', padding: '2rem' }}>
            <div className="titreProd">Loading product...</div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div id="contenu">
        <div id="content_prodcard">
          <div className="prodcardBase" style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
            <div className="titreProd">Error: {error}</div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div id="contenu">
        <div id="content_prodcard">
          <div className="prodcardBase" style={{ textAlign: 'center', padding: '2rem' }}>
            <div className="titreProd">Product not found</div>
          </div>
        </div>
      </div>
    )
  }

  const hasDiscount = product.originalPrice && product.price < product.originalPrice
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null

  const isInWishlist = wishlist.some((item) => item.id === product.id)

  const photos = PHOTO_LETTERS.filter((l) => product['image_' + l])
  const activeSrc = product['image_' + activePhoto] || product.image

  const descClean = product?.description?.replace(/<[^>]*>/g, '').slice(0, 200) || 'View product details'

  return (
    <div id="contenu">
      <div id="content_prodcard">
        <SEOHead title={product?.name || ''} description={descClean} image={product?.image_main || ''} />
         <div id="prodcard2">
          <div>
            <div id="filArianeProdcard" className="filArianeProdcard">
                <a id="prodcard_return" href="javascript:;" onClick={() => navigate(-1)}>
                  <i className="icon-flecheGauche"></i>Return
                </a>
            </div>

            <div style={{ display: 'flex', flexWrap: 'nowrap', width: '100%', alignItems: 'flex-start' }}>
              <div className="productView">
                {photos.map((letter) => (
                  <a key={letter} href="javascript:;" data-letter={letter}
                    onMouseOver={() => replaceImage(letter)}
                    className={activePhoto === letter ? 'active' : ''}>
                    <img id={'productImageThumb_' + letter} className="thumbnail"
                      src={product['image_' + letter]} alt={product.name}
                      style={{ maxWidth: '100%' }} />
                  </a>
                ))}
              </div>

              <div className="productBigView">
                <span id="product_vignette">
                  {product.isNew && <span className="dis_infoType nouveautes">New arrivals</span>}
                </span>
                <span className="dis_content_vignette_discount" style={{ display: hasDiscount ? 'block' : 'none' }}>
                  <div className="vignette_discount_rounded">
                    -{discountPercent}<sup>%</sup>
                  </div>
                </span>
                <div>
                  <img src={activeSrc} className="thumb120 photo product_zoom" id="productImage" alt={product.name} />
                </div>
                <div className="ref_produit">
                  <div>
                    <b>Product reference:</b> <span id="products_image_refspartoo">{product.id}</span>
                  </div>
                </div>
                <div id="other_color_prodcard">
                  <div className="prodcardOtherInfosTitle">
                    <h2 className="seo_hn_tag">Other colours available :</h2>
                  </div>
                  <div className="home_carousel fewProducts">
                    <div className="carousel">
                      <div>
                        <Link to={'/products/' + product.slug} className="">
                          <picture>
                            <img src={product.image_A || product.image} alt={product.name} />
                          </picture>
                        </Link>
                        <Link to={'/products/' + product.slug} className="moreProducts">{product.color || product.name}</Link>
                      </div>
                    </div>
                    <i className="icon-flecheDroite suiv"></i>
                    <i className="icon-flecheGauche preced"></i>
                  </div>
                </div>
              </div>

              <div className="prodcardBase">
                  <div>
                    <Link to={'/brands/' + (product.brandSlug || encodeURIComponent(product.brandName))}>
                      <img className="brandLogo" src={product.brandLogo || '/images/fallback.png'} border="0" alt={product.brandName} />
                    </Link>
                    <div className="productNameColor">
                      <span><h1 className="seo_hn_tag">{product.name}</h1></span>
                      <br />
                      <span>{product.color || ''}</span>
                    </div>
                  </div>

                  <div className="productPrice">
                    {product.sizes && product.sizes.map((size) => (
                      <span key={size.id} className="display_price_by_size_id"
                        id={'display_price_size_id' + size.id}
                        style={{ display: selectedSize?.id === size.id ? 'inline' : 'none' }}>
                        <span className="product_price_div">
                          <span className="product_price_span">
                            {hasDiscount && <s>${Number(product.originalPrice).toFixed(2)}</s>}
                            <span>${Number(product.price).toFixed(2)}</span>
                          </span>
                        </span>
                        {product.isNew && <span className="dis_infoType nouveautes">New arrivals</span>}
                      </span>
                    ))}
                    {(!product.sizes || product.sizes.length === 0) && (
                      <span className="product_price_div">
                        <span className="product_price_span">
                          {hasDiscount && <s>${Number(product.originalPrice).toFixed(2)}</s>}
                          <span>${Number(product.price).toFixed(2)}</span>
                        </span>
                      </span>
                    )}
                  </div>

                  <form name="cart_quantity" id="form_add_to_cart" onSubmit={(e) => { e.preventDefault(); handleAddToCart(); }}>
                    <div>
                      <div className="sizeList_container">
                        <div className="sizeList_title">Size:</div>
                        <div className={'sizeList_selected' + (!product.sizes?.length ? ' disabled' : '')}
                          onClick={() => setSizeListOpen(prev => !prev)}>
                          <div>
                            {selectedSize ? (
                              <>
                                <div className="size_name">{selectedSize.name}</div>
                                <div className="size_infos">
                                  <span></span>
                                  <span>{selectedSize.inStock ? 'in stock' : 'out of stock'}</span>
                                </div>
                              </>
                            ) : (
                              <div className="size_name">Select a size</div>
                            )}
                          </div>
                          <i className={'icon-flecheBas' + (sizeListOpen ? ' expanded' : '')}></i>
                        </div>
                        <ul className={'sizeList' + (sizeListOpen ? ' expanded' : '')} id="display_size_id">
                          {(product.sizes || []).map((size) => (
                            <li key={size.id} data-orderby={size.orderby || 0}
                              className={(selectedSize?.id === size.id ? 'selected ' : '') + (!size.inStock ? 'oos' : '')}
                              onClick={() => { setSelectedSize(size); setSizeListOpen(false) }}>
                              <input type="radio" name="size" value={size.id}
                                checked={selectedSize?.id === size.id} readOnly />
                              <div className="size_name">{size.name}</div>
                              <div className="size_infos">
                                <span></span>
                                <span>{size.inStock ? 'in stock' : 'Out of stock'}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="productSizeInfo info-size-clothes" id="info-size-clothes-none">
                        <span id="products_info_pointure2"><i className="icon-flecheDroite" style={{ verticalAlign: 'middle' }}></i></span>
                      </div>
                      {actionSuccess && <div className="confirmation_message" style={{ color: '#4caf50', marginBottom: '8px', fontWeight: 'bold' }}>{actionSuccess}</div>}
                      <button type="submit" className="btn btn-noir addToCart" id="add_to_cart_submit">
                        <i className="icon-panier"></i> Add to shopping bag
                      </button>
                      <i className={'icon-coeur' + (isInWishlist ? '-plein' : '')} id="add_to"
                        onClick={handleWishlistToggle} style={{ cursor: 'pointer' }}></i>
                    </div>
                  </form>

                  {actionError && <div className="registration_error">{actionError}</div>}

                  <span id="prodcard_freeshipping"><i className="icon-valider"></i>Fast delivery to your address</span>

                  <div className="prodcardInfosUtiles hypecult_display_special_info" info="open">
                    {product.description && (
                      <div id="productDescription">
                        <div className="product_detailed_infos">
                          <div info="open">
                            <div className={'productDescriptionTitle' + (detailsOpen.description ? ' productDescriptionTitle_over' : '')}
                              onClick={() => toggleDetail('description')}>Description</div>
                            {detailsOpen.description && (
                              <div>
                                <span id="products_description"
                                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(product.description) }} />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="product_detailed_infos">
                      <div className="sizeInfos">
                        <div className={'productDescriptionTitle' + (detailsOpen.advice ? ' productDescriptionTitle_over' : '')}
                          onClick={() => toggleDetail('advice')}>Advice</div>
                        {detailsOpen.advice && (
                          <div>
                            <span id="products_info_pointure">Free exchanges and returns within 30 days</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="product_detailed_infos">
                      <div className="sizeInfos">
                        <div className={'productDescriptionTitle' + (detailsOpen.delivery ? ' productDescriptionTitle_over' : '')}
                          onClick={() => toggleDetail('delivery')}>Delivery</div>
                        {detailsOpen.delivery && (
                          <div>
                            <span>Standard delivery within 3-5 business days</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="textes_details">
                      <div className="section_title">Product reference</div>
                      <span id="products_info_refspartoo">{product.id}</span>
                    </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="couleurs2">
            <div className="prodcardOtherInfosTitle">
              <h2 className="seo_hn_tag">Similar products</h2>
            </div>
            <div className="home_carousel">
              <div className="carousel">
                {relatedProducts.map((rp) => (
                  <div key={rp.id}>
                    <Link to={'/products/' + (rp.slug || rp.id)} aria-label={rp.name}>
                      <picture>
                        <LazyImage src={rp.image_A || rp.image} alt={rp.name} />
                      </picture>
                    </Link>
                    <Link to={'/products/' + (rp.slug || rp.id)} className="carousel_info brand">{rp.brandName}</Link>
                    <Link to={'/products/' + (rp.slug || rp.id)} className="carousel_info">{rp.name}</Link>
                    <Link to={'/products/' + (rp.slug || rp.id)} className="carousel_info prix">
                      {rp.originalPrice && <s>${Number(rp.originalPrice).toFixed(2)}</s>}
                      &nbsp;&nbsp;&nbsp;&nbsp;
                      <span>${Number(rp.price).toFixed(2)}</span>
                    </Link>
                  </div>
                ))}
              </div>
              <i className="icon-flecheDroite suiv" onClick={(e) => {
                const carousel = e.currentTarget.closest('.home_carousel').querySelector('.carousel')
                if (carousel) carousel.scrollBy({ left: 200, behavior: 'smooth' })
              }}></i>
              <i className="icon-flecheGauche preced" onClick={(e) => {
                const carousel = e.currentTarget.closest('.home_carousel').querySelector('.carousel')
                if (carousel) carousel.scrollBy({ left: -200, behavior: 'smooth' })
              }}></i>
            </div>
          </div>
        )}

        <LastViewedCarousel />
      </div>
    </div>
  )
}

export default ProductDetailPage
