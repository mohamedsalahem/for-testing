import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getProductBySlug, getRelatedProducts } from '../api/products'
import { useApp, useAppDispatch } from '../context/AppContext'
import { addToCart as apiAddToCart } from '../api/cart'
import { addToWishlist, removeWishlistItem } from '../api/wishlist'
import { recordProductView } from '../api/products'
import { submitReview, getProductReviews, updateReview, deleteReview } from '../api/reviews'
import StarRating from '../components/StarRating'
import LastViewedCarousel from '../components/LastViewedCarousel'
import LazyImage from '../components/LazyImage'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import { SEOHead, SITE_URL } from '../components/SEOHead'
import { optimizeCloudinaryUrl } from '../utils/cloudinary'
import { Helmet } from 'react-helmet-async'
import DOMPurify from 'dompurify'

function ProductDetailPage({ product: propProduct }) {
  const { slug } = useParams()
  const dispatch = useAppDispatch()
  const { wishlist, user } = useApp()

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
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState(null)
  const [reviewSuccess, setReviewSuccess] = useState(false)
  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [editingReview, setEditingReview] = useState(null)
  const [editRating, setEditRating] = useState(0)
  const [editComment, setEditComment] = useState('')
  const [reviewDeleting, setReviewDeleting] = useState(null)
  const [reviewUpdating, setReviewUpdating] = useState(false)

  function getPhotoLabels(count) {
    const labels = []
    for (let i = 0; i < count; i++) {
      labels.push(String.fromCharCode(65 + i))
    }
    return labels
  }

  const photoLabels = product && product.images ? getPhotoLabels(product.images.length) : []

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
    if (!product) return
    if (user) {
      recordProductView(product.id).catch(() => {})
    }
    try {
      const key = 'recentlyViewed'
      const raw = JSON.parse(localStorage.getItem(key) || '[]')
      const next = [{ id: product.id, name: product.name, slug: product.slug, price: product.price, originalPrice: product.originalPrice, brandName: product.brandName, image: product.image, isNew: product.isNew, isEco: product.isEco, categorySlug: product.categorySlug, categoryId: product.categoryId }]
        .concat(raw.filter(p => p.id !== product.id))
        .slice(0, 10)
      localStorage.setItem(key, JSON.stringify(next))
    } catch {}
  }, [product, user])

  useEffect(() => {
    if (!product) return
    setReviewsLoading(true)
    getProductReviews(product.id)
      .then(data => setReviews(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setReviewsLoading(false))
  }, [product])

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

  async function handleSubmitReview(e) {
    e.preventDefault()
    if (!user) {
      setReviewError('Please sign in to submit a review.')
      return
    }
    if (rating < 1 || rating > 5) {
      setReviewError('Please select a rating between 1 and 5.')
      return
    }
    setReviewError(null)
    setReviewSuccess(false)
    setReviewSubmitting(true)
    try {
      await submitReview(product.id, { rating, comment: comment.trim() || undefined })
      setReviewSuccess(true)
      setRating(0)
      setComment('')
      const data = await getProductReviews(product.id)
      setReviews(Array.isArray(data) ? data : [])
    } catch (err) {
      setReviewError(err.message || 'Failed to submit review.')
    } finally {
      setReviewSubmitting(false)
    }
  }

  if (loading) return <LoadingState>Loading product...</LoadingState>
  if (error) return <ErrorState message={error} />
  if (!product) return <ErrorState message="Product not found" />

  const hasDiscount = product.originalPrice && product.price < product.originalPrice
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null

  const isInWishlist = wishlist.some((item) => item.id === product.id)

  const photos = photoLabels.filter((l) => product['image_' + l])
  const activeSrc = product['image_' + activePhoto] || product.image

  const descClean = product?.description?.replace(/<[^>]*>/g, '').slice(0, 200) || 'View product details'

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    ...(product.gender ? [{ '@type': 'ListItem', position: 2, name: product.gender, item: `${SITE_URL}/${product.gender.toLowerCase()}` }] : []),
    { '@type': 'ListItem', position: 3, name: product.name, item: `${SITE_URL}/products/${product.slug || product.id}` },
  ]

  const productSchema = product ? {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: descClean,
    image: activeSrc || product.image,
    sku: product.id,
    brand: product.brandName ? { '@type': 'Brand', name: product.brandName } : undefined,
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/products/${product.slug || product.id}`,
      priceCurrency: 'USD',
      price: product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      ...(hasDiscount && product.originalPrice ? { priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] } : {}),
    },
    ...(reviews.length > 0 ? {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1),
        reviewCount: reviews.length,
      },
    } : {}),
  } : null

  return (
    <div id="contenu">
      <div id="content_prodcard">
        <SEOHead title={product?.name || ''} description={descClean} image={product?.image_main || ''} />
        {productSchema && <Helmet>
          <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
        </Helmet>}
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
                  <img src={optimizeCloudinaryUrl(activeSrc, 400)} className="thumb120 photo product_zoom" id="productImage" alt={product.name} />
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
                            <img src={optimizeCloudinaryUrl(product.image_A || product.image)} alt={product.name} />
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
                      {actionSuccess && <div className="confirmation_message" style={{ color: '#4caf50', marginBottom: '8px', fontWeight: 'bold' }} role="status">{actionSuccess}</div>}
                      <button type="submit" className="btn btn-noir addToCart" id="add_to_cart_submit">
                        <i className="icon-panier"></i> Add to shopping bag
                      </button>
                      <i className={'icon-coeur' + (isInWishlist ? '-plein' : '')} id="add_to"
                        onClick={handleWishlistToggle} style={{ cursor: 'pointer' }}></i>
                    </div>
                  </form>

                  {actionError && <div className="registration_error" role="alert">{actionError}</div>}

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

        <div className="prodcardOtherInfosTitle" style={{ marginTop: '2rem' }}>
          <h2 className="seo_hn_tag">Customer Reviews <span className="light" style={{ fontWeight: 'normal', fontSize: '14px', color: '#666' }}>({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span></h2>
        </div>
        {reviews.length > 0 && (
          <div style={{ marginBottom: '0.5rem' }}>
            <StarRating rating={Math.round(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length)} />
            <span style={{ fontSize: '13px', color: '#666', marginLeft: '0.5rem' }}>
              Average: {(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)} / 5
            </span>
          </div>
        )}
        {reviewsLoading ? (
          <LoadingState>Loading reviews...</LoadingState>
        ) : reviews.length > 0 ? (
          <div style={{ marginBottom: '1.5rem' }}>
            {reviews.map((r) => {
              const isOwnReview = user && r.User?.id === user.id
              const isEditing = editingReview === r.id
              return (
                <div key={r.id} style={{ padding: '0.75rem 0', borderBottom: '1px solid #eee' }}>
                  {isEditing ? (
                    <div>
                      <div style={{ marginBottom: '0.5rem' }}>
                        <StarRating rating={editRating} max={5} interactive onChange={setEditRating} />
                      </div>
                      <textarea
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        placeholder="Share your experience (optional)"
                        rows={3}
                        style={{ width: '100%', maxWidth: '400px', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box', marginBottom: '0.5rem' }}
                      />
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          className="btn btn-noir"
                          style={{ padding: '6px 16px', fontSize: '13px' }}
                          disabled={reviewUpdating || editRating < 1}
                          onClick={async () => {
                            if (editRating < 1) return
                            setReviewUpdating(true)
                            try {
                              await updateReview(product.id, { rating: editRating, comment: editComment.trim() || undefined })
                              const data = await getProductReviews(product.id)
                              setReviews(Array.isArray(data) ? data : [])
                              setEditingReview(null)
                            } catch (err) {
                              setReviewError(err.message || 'Failed to update review')
                            } finally {
                              setReviewUpdating(false)
                            }
                          }}
                        >{reviewUpdating ? 'Saving...' : 'Save'}</button>
                        <button
                          style={{ padding: '6px 16px', fontSize: '13px', background: 'none', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}
                          onClick={() => setEditingReview(null)}
                        >Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '14px' }}>{r.User?.firstName || 'Anonymous'}</strong>
                        <StarRating rating={r.rating} />
                        <span style={{ fontSize: '12px', color: '#999' }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                        {isOwnReview && (
                          <span style={{ marginLeft: 'auto', display: 'flex', gap: '0.25rem' }}>
                            <button
                              style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline', padding: '2px 6px' }}
                              onClick={() => { setEditingReview(r.id); setEditRating(r.rating); setEditComment(r.comment || '') }}
                              aria-label="Edit your review"
                            >Edit</button>
                            <button
                              style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline', padding: '2px 6px' }}
                              disabled={reviewDeleting === r.id}
                              onClick={async () => {
                                if (!window.confirm('Delete your review?')) return
                                setReviewDeleting(r.id)
                                try {
                                  await deleteReview(product.id)
                                  const data = await getProductReviews(product.id)
                                  setReviews(Array.isArray(data) ? data : [])
                                } catch (err) {
                                  setReviewError(err.message || 'Failed to delete review')
                                } finally {
                                  setReviewDeleting(null)
                                }
                              }}
                              aria-label="Delete your review"
                            >{reviewDeleting === r.id ? 'Deleting...' : 'Delete'}</button>
                          </span>
                        )}
                      </div>
                      {r.comment && <p style={{ margin: '0.25rem 0 0', fontSize: '14px', color: '#555' }}>{r.comment}</p>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <p style={{ color: '#666', marginBottom: '1rem' }}>No reviews yet. Be the first to review this product!</p>
        )}

        {user ? (
          <form onSubmit={handleSubmitReview} style={{ marginBottom: '2rem' }}>
            <div className="prodcardOtherInfosTitle">
              <h3 className="seo_hn_tag">Write a review</h3>
            </div>
            {reviewError && <div className="registration_error" style={{ marginBottom: '0.5rem' }} role="alert">{reviewError}</div>}
            {reviewSuccess && <div className="confirmation_message" style={{ color: '#4caf50', marginBottom: '0.5rem', fontWeight: 'bold' }} role="status">Review submitted successfully! Thank you.</div>}
            <div style={{ marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 'bold', marginRight: '0.5rem', display: 'block', marginBottom: '0.25rem' }}>Rating:</span>
              <StarRating rating={rating} max={5} interactive onChange={setRating} />
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this product (optional)"
                rows={3}
                style={{ width: '100%', maxWidth: '400px', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>
            <button type="submit" className="btn btn-noir" disabled={reviewSubmitting}>
              {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <p style={{ marginBottom: '2rem' }}>
            <Link to="/login">Sign in</Link> to write a review.
          </p>
        )}

        <LastViewedCarousel />
      </div>
    </div>
  )
}

export default ProductDetailPage
