import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

function Header() {
  const { user } = useApp()
  return (
    <>
      <header id="header">
        <div className="topLine">
          <div>
            <span>
              Customer service&nbsp;
              <a id="callNumber" href="tel:001 646 893 0173">001 646 893 0173<span id="call_horaires">monday - friday : 8h - 16h GMT (GMT / local call rates apply)</span></a>&nbsp;
            </span>
            <Link to="/account">Order tracking</Link>
            <Link to="/">Returns</Link>
            <Link to="/">Help & Contact</Link>
          </div>
        </div>
        <div className="header_top">
          <Link to="/" className="logo">
            <img src="/images/topLogo.svg" alt="Spartoo" width="230" height="115" />
          </Link>
          <form className="searchContainer search headerSearch" action="/products" method="get" id="form_search">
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
          <li>
            <Link to="/new-arrivals">New arrivals</Link>
            <div id="menuGlobal">
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/women">Women</Link></div>
                <div className="listLiens_specialLink_newF" style={{ background: 'url(/images/header_menu_new_sprite_pe---20260507.jpg) no-repeat 0 0' }}></div>
                <div><Link to="/women">Spring / Summer Collection</Link></div>
                <Link to="/women">New shoe collection</Link><br />
                <Link to="/women">New clothing collection</Link><br />
                <Link to="/women">New bag collection</Link><br />&nbsp;<br />
                <Link to="/women">This Weeks New Arrivals</Link> <br />
                <Link to="/women">This Months New Arrivals</Link> <br />
                <br />
                <div><Link to="/women">New arrivals this season</Link> <i className="icon-flecheDroite"></i></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/men">Men</Link></div>
                <div className="listLiens_specialLink_newH" style={{ background: 'url(/images/header_menu_new_sprite_pe---20260507.jpg) no-repeat 0 -87px' }}></div>
                <div><Link to="/men">Spring / Summer Collection</Link></div>
                <Link to="/men">New shoe collection</Link><br />
                <Link to="/men">New clothing collection</Link><br />
                <Link to="/men">New bag collection</Link><br />&nbsp;<br />
                <Link to="/men">This Weeks New Arrivals</Link><br />
                <Link to="/men">This Months New Arrivals</Link><br />
                <br />
                <div><Link to="/men">New arrivals this season</Link> <i className="icon-flecheDroite"></i></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/children">Children</Link></div>
                <div className="listLiens_specialLink_newK" style={{ background: 'url(/images/header_menu_new_sprite_pe---20260507.jpg) no-repeat 0 -174px' }}></div>
                <div><Link to="/children">Spring / Summer Collection</Link></div>
                <Link to="/children">New shoe collection</Link><br />
                <Link to="/children">New clothing collection</Link><br />
                <Link to="/children">New bag collection</Link><br />&nbsp;<br />
                <Link to="/children">This Weeks New Arrivals</Link><br />
                <Link to="/children">This Months New Arrivals</Link> <br />
                <br />
                <div><Link to="/children">New arrivals this season</Link> <i className="icon-flecheDroite"></i></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/products">Luxury</Link></div>
                <div className="listLiens_specialLink_newK" style={{ background: 'url(/images/header_menu_luxe---20260507.jpg) no-repeat 0 0' }}></div>
                <div><Link to="/products">Spring / Summer Collection</Link></div>
                <Link to="/products">New shoe collection</Link><br />
                <Link to="/products">New clothing collection</Link><br />
                <Link to="/products">New bag collection</Link><br />
                <br /><br /><br /><br />
                <div><Link to="/new-arrivals">New arrivals this season</Link> <i className="icon-flecheDroite"></i></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/trends">Inspirations Women</Link></div>
                <Link to="/trends">Summer fashion</Link><br />
                <Link to="/trends">Striped clothing</Link><br />
                <Link to="/trends">Boho style</Link><br />
                <Link to="/trends">Flower mania</Link><br />
                <div className="headerMenu_linkListTitle"><Link to="/trends">Inspirations Men</Link></div>
                <Link to="/trends">Colormania</Link><br />
                <Link to="/trends">Cool attitude</Link><br />
                <Link to="/trends">Mix of textures</Link><br />
                <Link to="/trends">New era</Link><br />
                <Link to="/" className="header_carteKdo" style={{ marginTop: 20 }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="/images/header_menu_carteKdo.gif" alt="Give the gift of fashion" />
                  Gift card
                </Link>
              </div>
            </div>
          </li>
          <li>
            <Link to="/women">Women</Link>
            <div id="menuFemme">
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/women">Women's Shoes</Link></div>
                <Link to="/women?category=sandals"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/women?category=sneakers"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/women?category=flip-flops-slides"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
                <Link to="/women?category=flat-shoes"><i className="icon-ballerines"></i> Flat shoes</Link><br />
                <Link to="/women?category=mules-clogs"><i className="icon-mules"></i> Mules / Clogs</Link><br />
                <Link to="/women?category=espadrilles"><i className="icon-espadrilles"></i> Espadrilles</Link><br />
                <Link to="/women?category=slippers"><i className="icon-chaussons"></i> Slippers</Link><br />
                <Link to="/women?category=court-shoes"><i className="icon-escarpins"></i> Court shoes</Link><br />
                <Link to="/women?category=ankle-boots"><i className="icon-boots"></i> Ankle boots / Boots</Link><br />
                <Link to="/women?category=boots"><i className="icon-bottes"></i> Boots</Link><br />
                <Link to="/women?category=slip-ons"><i className="icon-slipon"></i> Slip ons</Link><br />
                <Link to="/women?category=loafers-boat-shoes"><i className="icon-mocassins"></i> Loafers & Boat shoes</Link><br />
                <br />
                <div><Link to="/women">All women's shoes <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/women">Women's clothes</Link></div>
                <Link to="/women"><i className="icon-manteaux"></i> Coats</Link><br />
                <Link to="/women"><i className="icon-sweats"></i> Fleece</Link><br />
                <Link to="/women"><i className="icon-blouses"></i> Blouses</Link><br />
                <Link to="/women"><i className="icon-pantalons"></i> Trousers</Link><br />
                <Link to="/women"><i className="icon-robes"></i> Dresses</Link><br />
                <Link to="/women"><i className="icon-jeans"></i> Jeans</Link><br />
                <Link to="/women"><i className="icon-vestes"></i> Jackets</Link><br />
                <Link to="/women"><i className="icon-tshirt"></i> T-shirts & Polo shirts</Link><br />
                <Link to="/women"><i className="icon-pulls"></i> Jumpers & Cardigans</Link><br />
                <Link to="/women"><i className="icon-chemises"></i> Dress shirts</Link><br />
                <Link to="/women"><i className="icon-joggings"></i> Joggers & Tracksuits</Link><br />
                <Link to="/women"><i className="icon-jupes"></i> Skirts</Link><br />
                <br />
                <div><Link to="/women">All women's clothing <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/brands">Women's underwear</Link></div>
                <Link to="/women"><i className="icon-soutifs"></i> Bras</Link><br />
                <Link to="/women"><i className="icon-slips"></i> Knickers/panties and other botto</Link><br />
                <Link to="/women"><i className="icon-underwear"></i> Other types of lingerie</Link><br />
                <br />
                <div className="headerMenu_linkListTitle"><Link to="/women">Women's bags</Link></div>
                <Link to="/women"><i className="icon-sacamain"></i> Handbags</Link><br />
                <Link to="/women"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</Link><br />
                <Link to="/women"><i className="icon-sacados"></i> Rucksacks</Link><br />
                <Link to="/women"><i className="icon-cabas"></i> Shopper bags</Link><br />
                <Link to="/women"><i className="icon-pochette"></i> Pouches / Clutches</Link><br />
                <Link to="/women"><i className="icon-valise"></i> Suitcase</Link><br />
                <Link to="/women"><i className="icon-valise"></i> Travel bags</Link><br />
                <br />
                <div><Link to="/women">All women's bags <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/women">Sport</Link></div>
                <Link to="/women"><i className="icon-sport"></i> Sports shoes</Link><br />
                <Link to="/women?category=sneakers"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/women?category=flip-flops-slides"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
                <Link to="/women"><i className="icon-sacsport"></i> Sports bags</Link><br />
                <Link to="/women"><i className="icon-bermudas"></i> Shorts</Link><br />
                <br />
                <div className="headerMenu_linkListTitle"><Link to="/products">Luxury</Link></div>
                <Link to="/women?category=sneakers"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/women"><i className="icon-sacamain"></i> Handbags</Link><br />
                <Link to="/women?category=sandals"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/women?category=ankle-boots"><i className="icon-boots"></i> Ankle boots / Boots</Link><br />
                <Link to="/women"><i className="icon-tshirt"></i> T-shirts & Polo shirts</Link><br />
                <Link to="/women"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</Link><br />
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/brands">Selected Brands</Link></div>
                <Link to="/brands">BIRKENSTOCK</Link><br />
                <Link to="/brands">Converse</Link><br />
                <Link to="/brands">Crocs</Link><br />
                <Link to="/brands">Havaianas</Link><br />
                <Link to="/brands">Verbenas</Link><br />
                <br />
                <div className="headerMenu_linkListTitle">Shop the selection</div>
                <Link to="/women">Large sizes</Link><br />
                <Link to="/women">Streetwear</Link><br />
                <Link to="/women"><i className="icon-eco" style={{ color: '#428863' }}></i> Ecofriendly</Link><br />
                <div className="headerMenu_linkListTitle"><Link to="/trends">Inspirations</Link></div>
                <Link to="/" className="header_carteKdo" style={{ marginTop: 20 }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="/images/header_menu_carteKdo.gif" alt="Give the gift of fashion" />
                  Gift card
                </Link>
              </div>
            </div>
          </li>
          <li>
            <Link to="/men">Men</Link>
            <div id="menuHomme">
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/men">Men's Shoes</Link></div>
                <Link to="/men"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/men"><i className="icon-chaussons"></i> Slippers</Link><br />
                <Link to="/men"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
                <Link to="/men"><i className="icon-espadrilles"></i> Espadrilles</Link><br />
                <Link to="/men"><i className="icon-derbies"></i> Derby shoes & Brogue shoes</Link><br />
                <Link to="/men"><i className="icon-mocassins"></i> Loafers & Boat shoes</Link><br />
                <Link to="/men"><i className="icon-mules"></i> Mules / Clogs</Link><br />
                <Link to="/men"><i className="icon-slipon"></i> Slip ons</Link><br />
                <Link to="/men"><i className="icon-sport"></i> Sports shoes</Link><br />
                <Link to="/men"><i className="icon-boots"></i> Ankle boots / Boots</Link><br />
                <Link to="/men"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/men"><i className="icon-skate"></i> Skate shoes</Link><br />
                <br />
                <div><Link to="/men">All men's shoes <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/men">Men's clothes</Link></div>
                <Link to="/men"><i className="icon-manteaux"></i> Coats</Link><br />
                <Link to="/men"><i className="icon-jeans"></i> Jeans</Link><br />
                <Link to="/men"><i className="icon-tshirt"></i> T-shirts & Polo shirts</Link><br />
                <Link to="/men"><i className="icon-sweats"></i> Fleece</Link><br />
                <Link to="/men"><i className="icon-vestes"></i> Jackets</Link><br />
                <Link to="/men"><i className="icon-bermudas"></i> Shorts</Link><br />
                <Link to="/men"><i className="icon-joggings"></i> Joggers & Tracksuits</Link><br />
                <Link to="/men"><i className="icon-chemises"></i> Dress shirts</Link><br />
                <Link to="/men"><i className="icon-pantalons"></i> Trousers</Link><br />
                <Link to="/men"><i className="icon-pulls"></i> Jumpers & Cardigans</Link><br />
                <Link to="/men"><i className="icon-maillotsbain"></i> Swimwear</Link><br />
                <Link to="/men"><i className="icon-pyjamas"></i> Pyjamas / Nightgowns</Link><br />
                <br />
                <div><Link to="/men">All men's clothing <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/brands">Men's underwear</Link></div>
                <Link to="/men"><i className="icon-boxers"></i> Boxer shorts</Link><br />
                <Link to="/men"><i className="icon-calecons"></i> Boxers</Link><br />
                <Link to="/men"><i className="icon-slips"></i> Underpants / Brief</Link><br />
                <br />
                <div className="headerMenu_linkListTitle"><Link to="/men">Men's bags</Link></div>
                <Link to="/men"><i className="icon-portedoc"></i> Briefcases</Link><br />
                <Link to="/men"><i className="icon-sacamain"></i> Handbags</Link><br />
                <Link to="/men"><i className="icon-sacados"></i> Rucksacks</Link><br />
                <Link to="/men"><i className="icon-pochette"></i> Pouches / Clutches</Link><br />
                <Link to="/men"><i className="icon-valise"></i> Suitcase</Link><br />
                <Link to="/men"><i className="icon-valise"></i> Travel bags</Link><br />
                <Link to="/men"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</Link><br />
                <br />
                <div><Link to="/men">All men's bags <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/men">Sport</Link></div>
                <Link to="/men"><i className="icon-sport"></i> Sports shoes</Link><br />
                <Link to="/men"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/men"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
                <Link to="/men"><i className="icon-sacsport"></i> Sports bags</Link><br />
                <Link to="/men"><i className="icon-maillotsbain"></i> Swimwear</Link><br />
                <br />
                <div className="headerMenu_linkListTitle"><Link to="/products">Luxury</Link></div>
                <Link to="/men"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/men"><i className="icon-portedoc"></i> Briefcases</Link><br />
                <Link to="/men"><i className="icon-tshirt"></i> T-shirts & Polo shirts</Link><br />
                <Link to="/men"><i className="icon-sweats"></i> Fleece</Link><br />
                <Link to="/men"><i className="icon-manteaux"></i> Coats</Link><br />
                <Link to="/men"><i className="icon-vestes"></i> Jackets</Link><br />
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/brands">Selected Brands</Link></div>
                <Link to="/brands">Bamba By Victoria</Link><br />
                <Link to="/brands">Dockers by Gerli</Link><br />
                <Link to="/brands">Giesswein</Link><br />
                <Link to="/brands">Havaianas</Link><br />
                <Link to="/brands">Josef Seibel</Link><br />
                <br />
                <div className="headerMenu_linkListTitle">Shop the selection</div>
                <Link to="/men">Large sizes</Link><br />
                <Link to="/men">Streetwear</Link><br />
                <Link to="/men"><i className="icon-eco" style={{ color: '#428863' }}></i> Ecofriendly</Link><br />
                <div className="headerMenu_linkListTitle"><Link to="/trends">Inspirations</Link></div>
                <Link to="/" className="header_carteKdo" style={{ marginTop: 20 }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="/images/header_menu_carteKdo.gif" alt="Give the gift of fashion" />
                  Gift card
                </Link>
              </div>
            </div>
          </li>
          <li>
            <Link to="/children">Children</Link>
            <div id="menuEnfant">
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/children">Baby (0-2 years)</Link></div>
                <Link to="/products"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/products"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/products"><i className="icon-boots"></i> Ankle boots / Boots</Link><br />
                <Link to="/products"><i className="icon-chaussons"></i> Slippers</Link><br />
                <Link to="/products"><i className="icon-ballerines"></i> Flat shoes</Link><br />
                <Link to="/products"><i className="icon-tshirt"></i> T-shirts & Polo shirts</Link><br />
                <Link to="/products"> Sets & Outfits</Link><br />
                <Link to="/products"><i className="icon-manteaux"></i> Coats</Link><br />
                <br /><br /><br />
                <div><Link to="/children">All shoes <i className="icon-flecheDroite"></i></Link></div>
                <div><Link to="/children">All clothing <i className="icon-flecheDroite"></i></Link></div>
                <div><Link to="/children">All bags <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/children">Children (2-12 years)</Link></div>
                <Link to="/products"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/products"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/products"><i className="icon-boots"></i> Ankle boots / Boots</Link><br />
                <Link to="/products"><i className="icon-bottes"></i> Boots</Link><br />
                <Link to="/products"><i className="icon-chaussons"></i> Slippers</Link><br />
                <Link to="/products"><i className="icon-tshirt"></i> T-shirts & Polo shirts</Link><br />
                <Link to="/products"><i className="icon-manteaux"></i> Coats</Link><br />
                <Link to="/products"><i className="icon-sweats"></i> Fleece</Link><br />
                <Link to="/products"><i className="icon-cartable"></i> School bags</Link><br />
                <Link to="/products"><i className="icon-sacados"></i> Rucksacks</Link><br />
                <br />
                <div><Link to="/children">All shoes <i className="icon-flecheDroite"></i></Link></div>
                <div><Link to="/children">All clothing <i className="icon-flecheDroite"></i></Link></div>
                <div><Link to="/children">All bags <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/children">Teens (12-16 years)</Link></div>
                <Link to="/products"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/products"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/products"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
                <Link to="/products"><i className="icon-espadrilles"></i> Espadrilles</Link><br />
                <Link to="/products"><i className="icon-ballerines"></i> Flat shoes</Link><br />
                <Link to="/products"><i className="icon-tshirt"></i> T-shirts & Polo shirts</Link><br />
                <Link to="/products"><i className="icon-sweats"></i> Fleece</Link><br />
                <Link to="/products"><i className="icon-manteaux"></i> Coats</Link><br />
                <Link to="/products"><i className="icon-sacamain"></i> Handbags</Link><br />
                <Link to="/products"><i className="icon-sacados"></i> Rucksacks</Link><br />
                <br />
                <div><Link to="/children">All shoes <i className="icon-flecheDroite"></i></Link></div>
                <div><Link to="/children">All clothing <i className="icon-flecheDroite"></i></Link></div>
                <div><Link to="/children">All bags <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/brands">Selected Brands</Link></div>
                <Link to="/brands">Biomecanics</Link><br />
                <Link to="/brands">Citrouille et Compagnie</Link><br />
                <Link to="/brands">Converse</Link><br />
                <Link to="/brands">Easy Peasy</Link><br />
                <Link to="/brands">GBB</Link><br />
                <Link to="/brands">Geox</Link><br />
                <Link to="/brands">Gola</Link><br />
                <Link to="/brands">Kickers</Link><br />
                <Link to="/brands">Little Mary</Link><br />
                <Link to="/brands">Minibel</Link><br />
                <Link to="/brands">Puma</Link><br />
                <Link to="/brands">Tartine Et Chocolat</Link><br />
                <Link to="/brands">adidas</Link><br />
                <div><Link to="/brands">All brands for Children <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle">Brand focus</div>
                <Link to="/brands">
                  <img className="lazyHeader" src="/images/trans.gif" data-original="/images/header_kids_7936---20260507.jpg" alt="Easy Peasy" />
                </Link>
                <Link to="/" className="header_carteKdo" style={{ marginTop: 20 }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="/images/header_menu_carteKdo.gif" alt="Give the gift of fashion" />
                  Gift card
                </Link>
              </div>
            </div>
          </li>
          <li>
            <Link to="/brands" id="headerMenuBrand">480 Brands</Link>
            <div id="menuBrand">
              <ul>
                <li>
                  <p className="menuBrandDiv">Top 100</p>
                  <div id="topBrand">
                    <div className="listBrand">
                      <span className="brandLetter">A</span><br />
                      <Link to="/brands">adidas</Link><br />
                      <Link to="/brands">Armistice</Link><br />
                      <Link to="/brands">Art of Soule</Link><br />
                      <span className="brandLetter">B</span><br />
                      <Link to="/brands" className="bestBrand">BIRKENSTOCK</Link><br />
                      <Link to="/brands" className="bestBrand">BOTD</Link><br />
                      <Link to="/brands">Bamba By Victoria</Link><br />
                      <Link to="/brands" className="bestBrand">Betty London</Link><br />
                      <Link to="/brands">Biomecanics</Link><br />
                      <Link to="/brands">Buffalo</Link><br />
                      <span className="brandLetter">C</span><br />
                      <Link to="/brands">Cacatoès</Link><br />
                      <Link to="/brands" className="bestBrand">Carlington</Link><br />
                      <Link to="/brands" className="bestBrand">Casual Attitude</Link><br />
                      <Link to="/brands">Cetti</Link><br />
                      <Link to="/brands">Chattawak</Link><br />
                      <Link to="/brands" className="bestBrand">Citrouille et Compagnie</Link><br />
                      <Link to="/brands">Clarks</Link><br />
                      <Link to="/brands" className="bestBrand">Converse</Link><br />
                      <Link to="/brands">Cosmo Paris</Link><br />
                      <Link to="/brands">Crocs</Link><br />
                      <span className="brandLetter">D</span><br />
                    </div>
                    <div className="listBrand">
                      <Link to="/brands">Dockers by Gerli</Link><br />
                      <Link to="/brands">Dorking</Link><br />
                      <Link to="/brands" className="bestBrand">Dream in Green</Link><br />
                      <span className="brandLetter">E</span><br />
                      <Link to="/brands" className="bestBrand">Easy Peasy</Link><br />
                      <Link to="/brands">El Naturalista</Link><br />
                      <span className="brandLetter">F</span><br />
                      <Link to="/brands" className="bestBrand">Fericelli</Link><br />
                      <Link to="/brands">Fluchos</Link><br />
                      <Link to="/brands">Fly London</Link><br />
                      <Link to="/brands">Freeman T.Porter</Link><br />
                      <span className="brandLetter">G</span><br />
                      <Link to="/brands">G-Star Raw</Link><br />
                      <Link to="/brands" className="bestBrand">GBB</Link><br />
                      <Link to="/brands">Geox</Link><br />
                      <Link to="/brands">Giesswein</Link><br />
                      <Link to="/brands">Gola</Link><br />
                      <Link to="/brands">Guess</Link><br />
                      <span className="brandLetter">H</span><br />
                      <Link to="/brands">Havaianas</Link><br />
                      <Link to="/brands">Hispanitas</Link><br />
                      <Link to="/brands">hummel</Link><br />
                    </div>
                    <div className="listBrand">
                      <span className="brandLetter">I</span><br />
                      <Link to="/brands">Ipanema</Link><br />
                      <Link to="/brands">Irregular Choice</Link><br />
                      <span className="brandLetter">J</span><br />
                      <Link to="/brands" className="bestBrand">JB Martin</Link><br />
                      <Link to="/brands">JOTT</Link><br />
                      <Link to="/brands">Jack & Jones</Link><br />
                      <Link to="/brands" className="bestBrand">Josef Seibel</Link><br />
                      <span className="brandLetter">K</span><br />
                      <Link to="/brands">Kangaroos</Link><br />
                      <Link to="/brands">Kickers</Link><br />
                      <span className="brandLetter">L</span><br />
                      <Link to="/brands">Laura Vita</Link><br />
                      <Link to="/brands">Le Tanneur</Link><br />
                      <Link to="/brands">Lemon Jelly</Link><br />
                      <Link to="/products">Les Petites Bombes</Link><br />
                      <Link to="/brands" className="bestBrand">Little Mary</Link><br />
                      <Link to="/brands">Lloyd</Link><br />
                      <span className="brandLetter">M</span><br />
                      <Link to="/brands">MTNG</Link><br />
                      <Link to="/brands">Marco Tozzi</Link><br />
                      <Link to="/brands">Meindl</Link><br />
                      <Link to="/brands">Minibel</Link><br />
                    </div>
                    <div className="listBrand">
                      <Link to="/brands" className="bestBrand">Moony Mood</Link><br />
                      <span className="brandLetter">P</span><br />
                      <Link to="/brands" className="bestBrand">Pellet</Link><br />
                      <Link to="/brands">Philippe Model</Link><br />
                      <Link to="/brands">Primigi</Link><br />
                      <Link to="/brands">Puma</Link><br />
                      <span className="brandLetter">S</span><br />
                      <Link to="/brands">Schott</Link><br />
                      <Link to="/brands" className="bestBrand">So Size</Link><br />
                      <Link to="/brands">Superga</Link><br />
                      <span className="brandLetter">T</span><br />
                      <Link to="/brands" className="bestBrand">TBS</Link><br />
                      <Link to="/brands">Tamaris</Link><br />
                      <Link to="/brands">Tann's</Link><br />
                      <Link to="/brands">Tartine Et Chocolat</Link><br />
                      <Link to="/brands">The North Face</Link><br />
                      <Link to="/products">Tommy Hilfiger</Link><br />
                      <Link to="/brands">Toms</Link><br />
                      <span className="brandLetter">U</span><br />
                      <Link to="/brands">Unisa</Link><br />
                      <span className="brandLetter">V</span><br />
                      <Link to="/brands">Vanessa Wu</Link><br />
                      <Link to="/brands">Vans</Link><br />
                    </div>
                    <div className="listBrand">
                      <Link to="/brands">Verbenas</Link><br />
                      <span className="brandLetter">Y</span><br />
                      <Link to="/brands">YOKONO</Link><br />
                      <Link to="/brands" className="bestBrand">Yurban</Link><br />
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </li>
          <li className="autrementLi"><Link to="/eco-friendly">Ecofriendly fashion </Link>
            <div id="menuAutre">
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/eco-friendly"><i className="icon-eco" style={{ color: '#428863' }}></i> Ecofriendly</Link></div>
                <Link to="/products"><i className="icon-chaussons"></i> Slippers</Link><br />
                <Link to="/products"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/products"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/products"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
                <Link to="/products"><i className="icon-espadrilles"></i> Espadrilles</Link><br />
                <Link to="/products"><i className="icon-tshirt"></i> T-shirts & Polo shirts</Link><br />
                <Link to="/products"><i className="icon-ballerines"></i> Flat shoes</Link><br />
                <Link to="/products"><i className="icon-mules"></i> Mules / Clogs</Link><br />
                <Link to="/products"><i className="icon-slipon"></i> Slip ons</Link><br />
                <Link to="/products"><i className="icon-jeans"></i> Jeans</Link><br />
                <Link to="/products"><i className="icon-derbies"></i> Derby shoes & Brogue shoes</Link><br />
                <div><Link to="/products">All styles <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <Link to="/brands" style={{ marginRight: 20 }}><img src="/images/header_autrement_brands_940.jpg" alt="Dream in Green" /></Link>
                <Link to="/brands"><img src="/images/header_autrement_brands_7936.jpg" alt="Easy Peasy" /></Link>
              </div>
            </div>
          </li>
          <li><Link to="/sneakers">SNEAKERS</Link>
            <div id="menuSneakers">
              <div><div className="headerMenu_linkListTitle"><Link to="/brands">See all styles <i className="icon-flecheDroite"></i></Link></div></div>
              <div>
                <div style={{ textAlign: 'center' }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/logo-marque-63.jpg" alt="Asics" />
                </div>
                <Link to="/products">Gel-venture 6 Gs</Link><br />
                <Link to="/products">Venture 6 Gs</Link><br />
                <Link to="/products">Gel-1130 Gs</Link><br />
                <Link to="/products">Gel-quantum Lyte Ii </Link><br />
                <div className="headerMenu_linkListTitle"><Link to="/brands">See all styles <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div style={{ textAlign: 'center' }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/logo-marque-4.jpg" alt="Nike" />
                </div>
                <Link to="/products">Air Max Excee</Link><br />
                <Link to="/products">Wearallday</Link><br />
                <Link to="/products">Pico 5 Td</Link><br />
                <Link to="/products">Court Royale 2</Link><br />
                <div className="headerMenu_linkListTitle"><Link to="/brands">See all styles <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div style={{ textAlign: 'center' }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/logo-marque-59.jpg" alt="Saucony" />
                </div>
                <Link to="/products">Jazz Original</Link><br />
                <Link to="/products">Jazz Court</Link><br />
                <Link to="/products">Shadow 5000</Link><br />
                <Link to="/products">Progrid Omni 9</Link><br />
                <div className="headerMenu_linkListTitle"><Link to="/brands">See all styles <i className="icon-flecheDroite"></i></Link></div>
              </div>
            </div>
          </li>
          <li><Link to="/sport">Sport</Link>
            <div id="menuSport">
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/products">Categories</Link></div>
                <Link to="/products"><i className="icon-sport"></i> Sports shoes</Link><br />
                <Link to="/products"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/products"><i className="icon-slipon"></i> Slip ons</Link><br />
                <Link to="/products"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
                <Link to="/products"><i className="icon-sacsport"></i> Sports bags</Link><br />
                <Link to="/products"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/products"><i className="icon-bermudas"></i> Shorts</Link><br />
                <Link to="/products"><i className="icon-brassieres"></i> Sport bras</Link><br />
                <Link to="/products"><i className="icon-maillotsbain"></i> Swimwear</Link><br />
                <div><Link to="/products">All styles <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div>
                  <Link to="/products"><img className="lazyHeader" src="/images/trans.gif" data-original="/branding/U2_responsive/images/headerMenu_12309.jpg" alt="Trail" /><br />Trail</Link>
                </div>
                <div>
                  <Link to="/products"><img className="lazyHeader" src="/images/trans.gif" data-original="/branding/U2_responsive/images/headerMenu_402.jpg" alt="Indoor sports trainers" /><br />Indoor sports trainers</Link>
                </div>
                <div>
                  <Link to="/products"><img className="lazyHeader" src="/images/trans.gif" data-original="/branding/U2_responsive/images/headerMenu_405.jpg" alt="Fitness / Training" /><br />Fitness / Training</Link>
                </div>
                <div>
                  <Link to="/products"><img className="lazyHeader" src="/images/trans.gif" data-original="/branding/U2_responsive/images/headerMenu_403.jpg" alt="Tennis" /><br />Tennis</Link>
                </div>
              </div>
            </div>
          </li>
          <li><Link to="/clearance">Outlet %</Link>
            <div id="menuPrixdoux">
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/women">Women</Link></div>
                <Link to="/women?category=sneakers"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/women?category=sandals"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/women?category=flip-flops-slides"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
                <Link to="/women?category=slippers"><i className="icon-chaussons"></i> Slippers</Link><br />
                <Link to="/women?category=ankle-boots"><i className="icon-boots"></i> Ankle boots / Boots</Link><br />
                <Link to="/women"><i className="icon-manteaux"></i> Coats</Link><br />
                <Link to="/women"><i className="icon-blouses"></i> Blouses</Link><br />
                <Link to="/women"><i className="icon-sweats"></i> Fleece</Link><br />
                <Link to="/women"><i className="icon-sacamain"></i> Handbags</Link><br />
                <Link to="/women"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</Link><br />
                <Link to="/women"><i className="icon-sacados"></i> Rucksacks</Link><br />
                <div><Link to="/women">All women's shoes <i className="icon-flecheDroite"></i></Link></div>
                <div><Link to="/women">See all the clothing for women <i className="icon-flecheDroite"></i></Link></div>
                <div><Link to="/women">All women's bags <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/men">Men</Link></div>
                <Link to="/men"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
              </div>
            </div>
          </li>
          <li><Link to="/exclusives">Exclusives</Link>
            <div id="menuExclu">
              <div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_939---20260507.jpg" alt="Betty London" /></Link></div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_985---20260507.jpg" alt="Casual Attitude" /></Link></div>
              </div>
              <div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_551---20260507.jpg" alt="Moony Mood" /></Link></div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_940---20260507.jpg" alt="Dream in Green" /></Link></div>
              </div>
              <div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_984---20260507.jpg" alt="Fericelli" /></Link></div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_1893---20260507.jpg" alt="Yurban" /></Link></div>
              </div>
              <div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_472---20260507.jpg" alt="Carlington" /></Link></div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_29549---20260507.jpg" alt="BOTD" /></Link></div>
              </div>
              <div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_1154---20260507.jpg" alt="Citrouille et Compagnie" /></Link></div>
                <div><Link to="/brands"><img className="lazyHeader" src="/images/trans.gif" data-original="/images/marques/headerMenu_1542---20260507.jpg" alt="So Size" /></Link></div>
              </div>
            </div>
          </li>
          <li><Link to="/luxury">Luxury</Link>
            <div id="menuLuxe">
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/brands">Selected Brands</Link></div>
                <Link to="/brands">ARIZONA LOVE</Link><br />
                <Link to="/brands">Anthology Paris</Link><br />
                <Link to="/products">Armani Exchange</Link><br />
                <Link to="/brands">Armani jeans</Link><br />
                <Link to="/brands">BOSS</Link><br />
                <Link to="/brands">Blauer</Link><br />
                <Link to="/brands">Calvin Klein Jeans</Link><br />
                <Link to="/brands">Casadei</Link><br />
                <Link to="/brands">Coach</Link><br />
                <Link to="/products">Emporio Armani</Link><br />
                <Link to="/products">Emporio Armani EA7</Link><br />
                <Link to="/brands">Le Tanneur</Link><br />
                <Link to="/brands">Philippe Model</Link><br />
                <div><Link to="/brands">All luxury brands <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/products">Shoes <i className="icon-flecheDroite"></i></Link></div>
                <Link to="/products"><i className="icon-sneakers"></i> Trainers</Link><br />
                <Link to="/products"><i className="icon-sandales"></i> Sandals</Link><br />
                <Link to="/products"><i className="icon-boots"></i> Ankle boots / Boots</Link><br />
                <Link to="/products"><i className="icon-mocassins"></i> Loafers & Boat shoes</Link><br />
                <Link to="/products"><i className="icon-mules"></i> Mules / Clogs</Link><br />
                <Link to="/products"><i className="icon-bottes"></i> Boots</Link><br />
                <Link to="/products"><i className="icon-chaussons"></i> Slippers</Link><br />
                <Link to="/products"><i className="icon-escarpins"></i> Court shoes</Link><br />
                <Link to="/products"><i className="icon-ballerines"></i> Flat shoes</Link><br />
                <Link to="/products"><i className="icon-tongs"></i> Flip-flops / Slides</Link><br />
                <Link to="/products"><i className="icon-espadrilles"></i> Espadrilles</Link><br />
                <Link to="/products"><i className="icon-derbies"></i> Derby shoes & Brogue shoes</Link><br />
                <Link to="/products"><i className="icon-slipon"></i> Slip ons</Link><br />
                <div><Link to="/products">All luxury shoes <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><Link to="/products">Leather goods <i className="icon-flecheDroite"></i></Link></div>
                <Link to="/products"><i className="icon-portedoc"></i> Briefcases</Link><br />
                <Link to="/products"><i className="icon-sacamain"></i> Handbags</Link><br />
                <Link to="/products"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</Link><br />
                <Link to="/products"><i className="icon-pochette"></i> Pouches / Clutches</Link><br />
                <Link to="/products"><i className="icon-cabas"></i> Shopper bags</Link><br />
                <Link to="/products"><i className="icon-portefeuille"></i> Wallets / Purses</Link><br />
                <Link to="/products"><i className="icon-sacados"></i> Rucksacks</Link><br />
                <Link to="/products"><i className="icon-sacsport"></i> Sports bags</Link><br />
                <Link to="/products"><i className="icon-valise"></i> Travel bags</Link><br />
                <Link to="/products"><i className="icon-vanity"></i> Vanity bags/ Toiletry bags</Link><br />
                <Link to="/products"><i className="icon-valise"></i> Suitcase</Link><br />
                <div><Link to="/products">All luxury leather goods <i className="icon-flecheDroite"></i></Link></div>
              </div>
              <img className="lazyHeader" src="/images/trans.gif" data-original="/images//headerMenu_luxe.jpg" alt="" style={{ margin: '25px 0 0 50px', alignSelf: 'baseline' }} />
            </div>
          </li>
          <div style={{ width: 'calc((100% - 1200px)/2)' }}></div>
        </ul>
      </nav>
    </>
  )
}

export default Header


