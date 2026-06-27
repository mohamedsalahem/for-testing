import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp, useAppDispatch } from '../context/AppContext'
import { getWishlist, removeWishlistItem, removeWishlistItems, clearWishlist } from '../api/wishlist'
import { addToCart } from '../api/cart'
import LazyImage from '../components/LazyImage'
import LastViewedCarousel from '../components/LastViewedCarousel'
import { SEOHead } from '../components/SEOHead'

function WishlistPage() {
  const { user, wishlist } = useApp()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(new Set())
  const [actionMsg, setActionMsg] = useState(null)
  const [addingIds, setAddingIds] = useState(new Set())

  useEffect(() => {
    if (!user) return
    setLoading(true)
    getWishlist()
      .then((data) => {
        const raw = Array.isArray(data) ? data : []
        const items = raw.map((item) => ({
          productId: item.productId,
          wishlistItemId: item.id,
          name: item.product?.name || '',
          brandName: item.product?.brandName || '',
          price: item.product?.price || 0,
          originalPrice: item.product?.compareAtPrice || null,
          image: item.product?.image || '',
          slug: item.product?.slug || '',
          color: item.product?.color || '',
          sizes: item.product?.sizes || [],
        }))
        dispatch({ type: 'SET_WISHLIST', payload: items })
      })
      .catch((err) => console.error('Failed to load wishlist:', err))
      .finally(() => setLoading(false))
  }, [user, dispatch])

  useEffect(() => {
    setSelected(new Set())
  }, [wishlist.length])

  const hasDiscount = (p) => p.originalPrice && p.price < p.originalPrice
  const discountPercent = (p) => hasDiscount(p) ? Math.round((1 - p.price / p.originalPrice) * 100) : null

  function toggleSelect(productId) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(productId)) next.delete(productId)
      else next.add(productId)
      return next
    })
  }

  function toggleSelectAll() {
    if (selected.size === wishlist.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(wishlist.map((p) => p.productId)))
    }
  }

  function deselectAll() {
    setSelected(new Set())
  }

  async function handleRemove(product) {
    try {
      if (user) {
        await removeWishlistItem(product.wishlistItemId)
      }
      dispatch({ type: 'WISHLIST_TOGGLE', payload: product })
    } catch (err) {
      console.error('Failed to remove wishlist item:', err)
    }
  }

  async function handleClearAll() {
    setActionMsg(null)
    try {
      if (user) {
        await clearWishlist()
      }
      dispatch({ type: 'CLEAR_WISHLIST' })
      setSelected(new Set())
    } catch (err) {
      setActionMsg(err.message || 'Failed to clear wishlist')
    }
  }

  async function handleAddToCart(product, size) {
    setAddingIds((prev) => new Set(prev).add(product.productId))
    setActionMsg(null)
    try {
      await addToCart(product.productId, size || (product.sizes?.[0]?.name) || '', product.color || '', 1)
      dispatch({ type: 'CART_ADD', payload: { ...product, quantity: 1, size: size || product.sizes?.[0]?.name || '' } })
    } catch (err) {
      setActionMsg(err.message || 'Failed to add to basket')
    } finally {
      setAddingIds((prev) => {
        const next = new Set(prev)
        next.delete(product.productId)
        return next
      })
    }
  }

  async function handleAddSelectedToCart() {
    const toAdd = wishlist.filter((p) => selected.has(p.productId))
    if (toAdd.length === 0) return
    setActionMsg(null)
    for (const product of toAdd) {
      try {
        await addToCart(product.productId, product.sizes?.[0]?.name || '', product.color || '', 1)
        dispatch({ type: 'CART_ADD', payload: { ...product, quantity: 1, size: product.sizes?.[0]?.name || '' } })
      } catch (err) {
        setActionMsg(err.message || 'Failed to add some items to basket')
        break
      }
    }
  }

  async function handleDeleteSelected() {
    const toRemove = wishlist.filter((p) => selected.has(p.productId))
    if (toRemove.length === 0) return
    setActionMsg(null)
    try {
      if (user) {
        const ids = toRemove.map((p) => p.wishlistItemId).filter(Boolean)
        if (ids.length > 0) {
          await removeWishlistItems(ids)
        }
      }
      toRemove.forEach((p) => dispatch({ type: 'WISHLIST_TOGGLE', payload: p }))
      setSelected(new Set())
    } catch (err) {
      setActionMsg(err.message || 'Failed to remove items')
    }
  }

  if (!wishlist || wishlist.length === 0) {
    return (
      <div id="content">
        <SEOHead title="Wishlist" description="View your saved items." noindex />
        <div id="wishlist">
          <div id="wish_title" className="header_title">
            <h1><i className="icon-coeur"></i>&nbsp;My favourites</h1>
            {loading ? (
              <p>Loading...</p>
            ) : (
              <p>Your favourites list is empty.</p>
            )}
            <button onClick={() => navigate('/exclusives')} id="continue_achat" className="btn btn-noir">
              <i className="icon-flecheGauche"></i><span>Continue shopping</span>
            </button>
          </div>
          <LastViewedCarousel />
        </div>
      </div>
    )
  }

  const allSelected = selected.size === wishlist.length

  return (
    <div id="content">
      <SEOHead title="Wishlist" description="View your saved items." noindex />
      <div id="wishlist">
        <a id="top"></a>
        <div id="wish_title" className="header_title">
          <h1><i className="icon-coeur"></i>&nbsp;My favourites</h1>
          <p>1. Do your browsing (favourites, Christmas list, private sales, sales, etc.) <br />
          2. Switch all or part of the selection to your basket in one click on the day of the event, on all your devices</p>
          <button onClick={() => navigate('/exclusives')} id="continue_achat" className="btn btn-noir">
              <i className="icon-flecheGauche"></i><span>Continue shopping</span>
            </button>
        </div>
        <hr />

        {actionMsg && <div className="registration_error">{actionMsg}</div>}

        <form id="article_select">
          <div className="pdct_wish">
            <div id="valid">
              <input type="hidden" id="products" value={wishlist.map(p => p.productId).join(',')} />
              <div className="wish_hint"><i className="icon-info"></i> Click on a product to select it.</div>
              <div className="nav_header_wish">
                <button
                  type="button"
                  id="all-checked-true"
                  className="btn btn-vert-outline"
                  onClick={toggleSelectAll}
                >
                  <i className="icon-valider"></i><span>Select all</span>
                </button>
                <button
                  type="button"
                  id="ajouter_panier"
                  className={'btn btn-vert btn-rose' + (selected.size === 0 ? '' : '')}
                  disabled={selected.size === 0}
                  onClick={handleAddSelectedToCart}
                >
                  <i className="icon-panier"></i><span>Add the selection to shopping basket</span>
                </button>
                <button
                  type="button"
                  id="all-checked-false"
                  className="btn btn-noir"
                  disabled={!allSelected}
                  onClick={deselectAll}
                >
                  <i className="icon-annuler"></i><span>Deselect all</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pdct_wish">
            <ul className="ct_products_wish">
              {wishlist.map((product) => {
                const checked = selected.has(product.productId)
                const discount = discountPercent(product)
                const sizes = product.sizes || []
                return (
                  <li key={product.productId} id={'toggle_' + product.productId} className={checked ? 'pdct_checked' : ''}>
                    <div className="nav_product">
                      <label className="toggle" style={{ pointerEvents: 'all' }}>
                        <input
                          type="checkbox"
                          autoComplete="off"
                          id={'product' + product.productId}
                          name={'product' + product.productId}
                          value={product.productId}
                          className="product_choose"
                          checked={checked}
                          onChange={() => toggleSelect(product.productId)}
                        />
                        <span className="slider round"></span>
                      </label>
                      <a
                        className="wish_close"
                        href="#"
                        onClick={(e) => { e.preventDefault(); handleRemove(product) }}
                      >
                        <i className="icon-poubelle"></i>
                      </a>
                    </div>
                    <div className="img-product">
                      <Link to={'/products/' + (product.slug || product.productId)}>
                        <LazyImage src={product.image} alt={product.name} width="200" height="250" />
                      </Link>
                    </div>
                    <div className="infosPdct">
                      <div>{product.brandName}</div>
                      <div>{product.name}</div>
                      {product.color && <div>{product.color}</div>}
                      <div className="price">
                        <span id={'div_product_old_price_' + product.productId} style={hasDiscount(product) ? {} : { display: 'none' }}>
                          {hasDiscount(product) && <del id={'product_old_price_' + product.productId}>${product.originalPrice.toFixed(2)}</del>}
                          &nbsp;&nbsp;
                        </span>
                        <span>
                          <strong id={'product_price_' + product.productId}>${product.price.toFixed(2)}</strong>
                        </span>
                        {discount && (
                          <div>
                            <div id={'div_product_discount_' + product.productId} className="vignette_discount_rounded">
                              <div>
                                <span id={'product_discount_' + product.productId}>{discount}</span><sup>%</sup>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="wish_select">
                      <div className="select-style">
                        <span className="label">Your size</span>
                        <select
                          className="custom_select size_select"
                          id={'size_' + product.productId}
                          defaultValue={sizes[0]?.id || ''}
                        >
                          {sizes.length === 0 && <option value="">Select a size</option>}
                          {sizes.map((s) => (
                            <option key={s.id} value={s.id}>
                              EUR: {s.name} - {s.inStock ? 'in stock' : 'out of stock'}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      id={product.productId}
                      className={'shopping_cart btn btn-small btn-noir btn-rose add1product'}
                      onClick={() => {
                        const select = document.getElementById('size_' + product.productId)
                        const size = select ? select.options[select.selectedIndex]?.text?.replace('EUR: ', '')?.split(' - ')[0]?.trim() : (product.sizes?.[0]?.name || '')
                        handleAddToCart(product, size)
                      }}
                      disabled={addingIds.has(product.productId)}
                    >
                      <i className="icon-panier"></i>
                      {addingIds.has(product.productId) ? 'Adding...' : 'Add to shopping basket'}
                    </button>
                    <Link
                      to={'/products/' + (product.slug || product.productId)}
                      className="product_info wishlist_go_to_product"
                    >
                      <i className="icon-rechercher"></i>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </form>

        <div className="bas_form">
          <div className="align_bas_form">
            <a id="delete_product" href="#" onClick={(e) => { e.preventDefault(); handleDeleteSelected() }}>
              <i className="icon-poubelle"></i> Delete your current favourites
            </a>
            <a href="/newsletter"><i className="icon-newsletter"></i> Receive news by e-mail</a>
          </div>
        </div>

        <div className="content-carousel-wishlist">
          <div className="home_title">Last viewed items</div>
          <LastViewedCarousel />
        </div>
      </div>
    </div>
  )
}

export default WishlistPage
