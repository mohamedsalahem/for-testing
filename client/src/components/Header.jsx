import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getMenu } from '../api/menu'

function Header() {
  const { user } = useApp()
  const [menuData, setMenuData] = useState(null)

  useEffect(() => {
    getMenu().then(setMenuData).catch(() => {})
  }, [])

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
          <form className="searchContainer search headerSearch" action="/products" method="get" id="form_search" role="search">
            <label htmlFor="keywords_field" className="sr-only">Search for a product, brand, reference</label>
            <input className="headerSearchBar" type="text" name="keywords" id="keywords_field" autoComplete="off" defaultValue="" placeholder="Search for a product, brand, reference" />
            <button id="submit_search" className="valid_search" type="submit" aria-label="Search"><i className="icon-rechercher"></i></button>
          </form>
          <div className="headerOptions">
            <div className="headerOption">
              <Link to={user ? '/account' : '/login'}><i className="icon-persoCompte"></i>{user ? 'My account' : 'Sign in'}</Link>
            </div>
            <div className="headerOption">
              <Link to="/wishlist"><i className="icon-coeur"></i>My Favourites</Link>
            </div>
            <div className="headerOption">
              <Link to="/cart"><i className="icon-panier"></i>Shopping bag</Link>
              <div id="topPanier"></div>
            </div>
          </div>
        </div>
      </header>
      <nav id="nav">
        <ul id="onglets">
          <div style={{ width: 'calc((100% - 1200px)/2)' }}></div>
          {menuData && menuData.tabs.map(tab => renderTab(tab))}
        </ul>
      </nav>
    </>
  )
}

export default Header