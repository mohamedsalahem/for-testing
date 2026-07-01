import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getMenu } from '../api/menu'
import SearchSuggestions from './SearchSuggestions'
import NotificationBell from './NotificationBell'

function Header() {
  const { user } = useApp()
  const navigate = useNavigate()
  const [menuData, setMenuData] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [bagHover, setBagHover] = useState(false)
  const searchRef = useRef(null)
  const inputRef = useRef(null)
  const navRef = useRef(null)
  const menuBtnRef = useRef(null)
  const debounceRef = useRef(null)

  useEffect(() => {
    getMenu().then(setMenuData).catch(() => {})
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [searchQuery])

  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      setShowSuggestions(true)
    }
  }, [debouncedQuery])

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (!mobileNavOpen) return
    const handler = (e) => {
      if (e.key === 'Escape') {
        setMobileNavOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [mobileNavOpen])

  function renderColumn(column, tabId) {
    if (!column) return null
    if (column.brandImages) {
      return (
        <div key={column.brandImages?.[0]?.src || Math.random()}>
          {column.brandImages.map((img, i) => (
            <div key={i}>
              <Link to={img.link}>
                <img className="lazyHeader" src="/images/trans.gif" data-original={img.src} alt={img.alt} />
              </Link>
            </div>
          ))}
        </div>
      )
    }
    if (column.brandLogo) {
      return (
        <div key={column.brandLogo}>
          <div style={{ textAlign: 'center' }}>
            <img className="lazyHeader" src="/images/trans.gif" data-original={column.brandLogo} alt={column.brandLogoAlt} />
          </div>
          {column.links && column.links.map((link, i) => (
            <Link key={i} to={link.link}>{link.label}</Link>
          ))}
          {column.allLink && (
            <div className="headerMenu_linkListTitle">
              <Link to={column.allLink.link}>See all styles <i className="icon-flecheDroite"></i></Link>
            </div>
          )}
        </div>
      )
    }
    if (column.sportImages) {
      return (
        <div key="sport-images">
          {column.sportImages.map((img, i) => (
            <div key={i}>
              <Link to={img.link}>
                <img className="lazyHeader" src="/images/trans.gif" data-original={img.src} alt={img.alt} /><br />{img.alt}
              </Link>
            </div>
          ))}
        </div>
      )
    }
    if (column.brandImage) {
      return (
        <div key="brand-focus">
          <div className="headerMenu_linkListTitle"><Link to={column.titleLink || '/brands'}>Brand focus</Link></div>
          <Link to="/brands">
            <img className="lazyHeader" src="/images/trans.gif" data-original={column.brandImage} alt={column.brandImageAlt} />
          </Link>
          {column.giftCard && renderGiftCard()}
        </div>
      )
    }

    return (
      <div key={column.title || Math.random()}>
        {column.title && (
          <div className="headerMenu_linkListTitle">
            <Link to={column.titleLink || '#'}>
              {column.iconClass && <i className={column.iconClass} style={column.iconClass === 'icon-eco' ? { color: '#428863' } : undefined}></i>}
              {column.title}
            </Link>
          </div>
        )}
        {column.imageClass && (
          <div className={column.imageClass} style={{ background: column.imageUrl ? `url(${column.imageUrl}) no-repeat 0 0` : undefined }}></div>
        )}
        {column.links && column.links.map((link, i) => (
          <span key={i}>
            <Link to={link.link}>
              {link.iconClass && <i className={link.iconClass}></i>}
              {link.label}
            </Link>
            {link.afterDivider && <><br />&nbsp;<br /></>}
            {!link.afterDivider && <br />}
          </span>
        ))}
        {column.allLink && (
          <div><Link to={column.allLink.link}>{column.allLink.label} <i className="icon-flecheDroite"></i></Link></div>
        )}
        {column.allLink2 && (
          <div><Link to={column.allLink2.link}>{column.allLink2.label} <i className="icon-flecheDroite"></i></Link></div>
        )}
        {column.allLink3 && (
          <div><Link to={column.allLink3.link}>{column.allLink3.label} <i className="icon-flecheDroite"></i></Link></div>
        )}
        {column.dynamicBrands && tabId === 'brands' && renderBrandsList()}
        {column.secondaryTitle && (
          <>
            <div className="headerMenu_linkListTitle"><Link to={column.secondaryTitleLink || '#'}>{column.secondaryTitle}</Link></div>
            {column.secondaryLinks && column.secondaryLinks.map((link, i) => (
              <span key={i}>
                <Link to={link.link}>
                  {link.iconClass && <i className={link.iconClass}></i>}
                  {link.label}
                </Link><br />
              </span>
            ))}
            {column.secondaryAllLink && (
              <div><Link to={column.secondaryAllLink.link}>{column.secondaryAllLink.label} <i className="icon-flecheDroite"></i></Link></div>
            )}
          </>
        )}
        {column.tertiaryTitle && (
          <>
            <div className="headerMenu_linkListTitle"><Link to={column.tertiaryTitleLink || '#'}>{column.tertiaryTitle}</Link></div>
          </>
        )}
        {column.giftCard && renderGiftCard()}
        {tabId === 'eco-friendly' && column.brandImage2 && (
          <Link to="/brands" style={{ marginRight: 20 }}>
            <img src={column.brandImage} alt={column.brandImageAlt} />
          </Link>
        )}
        {tabId === 'eco-friendly' && column.brandImage2 && (
          <Link to="/brands">
            <img src={column.brandImage2} alt={column.brandImageAlt2} />
          </Link>
        )}
      </div>
    )
  }

  function renderBrandsList() {
    if (!menuData) return null
    const brandTab = menuData.tabs.find(t => t.id === 'brands')
    if (!brandTab || !brandTab.groupedBrands) return null
    const letters = brandTab.brandLetters || []
    const groups = brandTab.groupedBrands
    return (
      <ul>
        <li>
          <p className="menuBrandDiv">Top 100</p>
          <div id="topBrand">
            {letters.map(letter => (
              <div key={letter} className="listBrand" style={letter > 'M' ? {} : undefined}>
                <span className="brandLetter">{letter}</span><br />
                {groups[letter].map(b => (
                  <span key={b.id}>
                    {b.isFeatured && <Link to={'/brands/' + b.slug} className="bestBrand">{b.name}</Link>}
                    {!b.isFeatured && <Link to={'/brands/' + b.slug}>{b.name}</Link>}
                    <br />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </li>
      </ul>
    )
  }

  function renderGiftCard() {
    return (
      <Link to="/" className="header_carteKdo" style={{ marginTop: 20 }}>
        <img className="lazyHeader" src="/images/trans.gif" data-original="/images/header_menu_carteKdo.gif" alt="Give the gift of fashion" />
        Gift card
      </Link>
    )
  }

  function renderTab(tab) {
    const menuId = tab.menuId || ''
    return (
      <li key={tab.id}>
        <Link to={tab.link}>{tab.label}</Link>
        {tab.id === 'brands' ? (
          <div id={menuId}>
            {renderBrandsList()}
          </div>
        ) : (
          <div id={menuId}>
            {tab.columns && tab.columns.map(col => renderColumn(col, tab.id))}
          </div>
        )}
      </li>
    )
  }

  return (
    <>
      <link rel="preload" as="image" href="/images/topLogo.svg" />
      <header id="header">
        <div className="topLine">
          <div>
            <span>
              Customer service&nbsp;
              <a id="callNumber" href={`tel:${import.meta.env.VITE_SUPPORT_PHONE}`}>{import.meta.env.VITE_SUPPORT_PHONE}<span id="call_horaires">monday - friday : 8h - 16h GMT (GMT / local call rates apply)</span></a>&nbsp;
            </span>
            <Link to="/account">Order tracking</Link>
            <Link to="/">Returns</Link>
            <Link to="/">Help & Contact</Link>
          </div>
        </div>
        <div className="header_top">
          <Link to="/" className="logo">
            <img src="/images/topLogo.svg" alt="Logo" width="230" height="115" fetchPriority="high" />
          </Link>
          <div className="searchContainer search headerSearch" id="form_search" role="search" ref={searchRef}>
            <label htmlFor="keywords_field" className="sr-only">Search for a product, brand, reference</label>
            <input
              className="headerSearchBar"
              type="text"
              name="keywords"
              id="keywords_field"
              autoComplete="off"
              placeholder="Search for a product, brand, reference"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
              }}
              onFocus={() => { if (debouncedQuery.trim().length >= 2) setShowSuggestions(true) }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setShowSuggestions(false)
                  inputRef.current?.blur()
                }
                if (e.key === 'Enter') {
                  e.preventDefault()
                  const trimmed = searchQuery.trim()
                  if (trimmed) {
                    setShowSuggestions(false)
                    navigate('/search?q=' + encodeURIComponent(trimmed))
                  }
                }
              }}
              ref={inputRef}
              aria-autocomplete="list"
              aria-controls="search-suggestions"
              aria-expanded={showSuggestions}
              aria-activedescendant={undefined}
            />
            <button
              id="submit_search"
              className="valid_search"
              type="button"
              aria-label="Search"
              onClick={() => {
                const trimmed = searchQuery.trim()
                if (trimmed) {
                  setShowSuggestions(false)
                  navigate('/search?q=' + encodeURIComponent(trimmed))
                }
              }}
            ><i className="icon-rechercher"></i></button>
            {showSuggestions && debouncedQuery.trim().length >= 2 && (
              <div id="search-suggestions">
                <SearchSuggestions
                  query={debouncedQuery}
                  onClose={() => setShowSuggestions(false)}
                />
              </div>
            )}
          </div>
          <div className="headerOptions">
            <div className="headerOption">
              <Link to={user ? '/account' : '/login'}><i className="icon-persoCompte"></i>{user ? 'My account' : 'Sign in'}</Link>
            </div>
            <div className="headerOption">
              <Link to="/wishlist"><i className="icon-coeur"></i>My Favourites</Link>
            </div>
            <div className="headerOption">
              <Link
                to="/cart"
                style={{ textDecoration: 'none', color: 'inherit' }}
                onMouseEnter={() => setBagHover(true)}
                onMouseLeave={() => setBagHover(false)}
              >
                <i className="icon-panier" style={{ color: bagHover ? '#c30040' : '#888' }}></i>
                <span style={{ display: 'block', fontSize: '0.75em', textTransform: 'uppercase', lineHeight: 1.2, marginTop: '2px', color: bagHover ? '#c30040' : '#888' }}>Shopping bag</span>
              </Link>
              <div id="topPanier"></div>
            </div>
            <NotificationBell />
          </div>
        </div>
      </header>
      <nav id="nav" ref={navRef} aria-label="Main navigation">
        <button
          ref={menuBtnRef}
          className="nav-toggle"
          onClick={() => setMobileNavOpen(v => !v)}
          aria-expanded={mobileNavOpen}
          aria-controls="onglets"
          aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
          style={{ display: 'none' }}
        >
          <span className="nav-toggle-icon"></span>
        </button>
        <ul id="onglets" style={mobileNavOpen ? { display: 'flex' } : undefined}>
          <div style={{ width: 'calc((100% - 1200px)/2)' }}></div>
          {menuData && menuData.tabs.map(tab => renderTab(tab))}
        </ul>
      </nav>
    </>
  )
}

export default Header