function Header() {
  return (
    <>
      <header id="header">
        <div className="topLine">
          <div>
            <span>
              Customer service&nbsp;
              <a id="callNumber" href="tel:001 646 893 0173">001 646 893 0173<span id="call_horaires">monday - friday : 8h - 16h GMT (GMT / local call rates apply)</span></a>&nbsp;
            </span>
            <a href="/account?commande=1">Order tracking</a>
            <a href="/returns">Returns</a>
            <a href="/help">Help & Contact</a>
          </div>
        </div>
        <div className="header_top">
          <a href="/" className="logo">
            <img src="/images/topLogo.svg" alt="Spartoo" width="230" height="115" />
          </a>
          <form className="searchContainer search headerSearch" action="/search" method="get" id="form_search">
            <input className="headerSearchBar" type="text" name="keywords" id="keywords_field" autoComplete="off" defaultValue="" placeholder="Search for a product, brand, reference" />
            <button id="submit_search" className="valid_search" type="submit" aria-label="Search"><i className="icon-rechercher"></i></button>
          </form>
          <div className="headerOptions">
            <div className="headerOption">
              <a href="/account"><i className="icon-persoCompte"></i>My account</a>
            </div>
            <div className="headerOption">
              <a href="/wishlist"><i className="icon-coeur"></i>My Favourites</a>
            </div>
            <div className="headerOption">
              <a href="/cart"><i className="icon-panier"></i>Shopping bag</a>
              <div id="topPanier"></div>
            </div>
          </div>
        </div>
      </header>
      <nav id="nav">
        <ul id="onglets">
          <div style={{ width: 'calc((100% - 1200px)/2)' }}></div>
          <li>
            <a href="/new-arrivals">New arrivals</a>
            <div id="menuGlobal">
              <div>
                <div className="headerMenu_linkListTitle"><a href="/new-arrivals-women">Women</a></div>
                <div className="listLiens_specialLink_newF" style={{ background: 'url(/images/header_menu_new_sprite_pe---20260507.jpg) no-repeat 0 0' }}></div>
                <div><a href="/new-arrivals-women">Spring / Summer Collection</a></div>
                <a href="/new-arrivals-women-shoes">New shoe collection</a><br />
                <a href="/new-arrivals-women-clothes">New clothing collection</a><br />
                <a href="/new-arrivals-women-bags">New bag collection</a><br />&nbsp;<br />
                <a href="/new-this-week-women">This Weeks New Arrivals</a> <br />
                <a href="/new-this-month-women">This Months New Arrivals</a> <br />
                <br />
                <div><a href="/new-arrivals-women">New arrivals this season</a> <i className="icon-flecheDroite"></i></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/new-arrivals-men">Men</a></div>
                <div className="listLiens_specialLink_newH" style={{ background: 'url(/images/header_menu_new_sprite_pe---20260507.jpg) no-repeat 0 -87px' }}></div>
                <div><a href="/new-arrivals-men">Spring / Summer Collection</a></div>
                <a href="/new-arrivals-men-shoes">New shoe collection</a><br />
                <a href="/new-arrivals-men-clothes">New clothing collection</a><br />
                <a href="/new-arrivals-men-bags">New bag collection</a><br />&nbsp;<br />
                <a href="/new-this-week-men">This Weeks New Arrivals</a><br />
                <a href="/new-this-month-men">This Months New Arrivals</a><br />
                <br />
                <div><a href="/new-arrivals-men">New arrivals this season</a> <i className="icon-flecheDroite"></i></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/new-arrivals-children">Children</a></div>
                <div className="listLiens_specialLink_newK" style={{ background: 'url(/images/header_menu_new_sprite_pe---20260507.jpg) no-repeat 0 -174px' }}></div>
                <div><a href="/new-arrivals-children">Spring / Summer Collection</a></div>
                <a href="/new-arrivals-children-shoes">New shoe collection</a><br />
                <a href="/new-arrivals-children-clothes">New clothing collection</a><br />
                <a href="/new-arrivals-children-bags">New bag collection</a><br />&nbsp;<br />
                <a href="/new-this-week-children">This Weeks New Arrivals</a><br />
                <a href="/new-this-month-children">This Months New Arrivals</a> <br />
                <br />
                <div><a href="/new-arrivals-children">New arrivals this season</a> <i className="icon-flecheDroite"></i></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/luxury?classement=NEW_PRODUCTS">Luxury</a></div>
                <div className="listLiens_specialLink_newK" style={{ background: 'url(/images/header_menu_luxe---20260507.jpg) no-repeat 0 0' }}></div>
                <div><a href="/luxury?classement=NEW_PRODUCTS">Spring / Summer Collection</a></div>
                <a href="/luxury-shoes?classement=NEW_PRODUCTS">New shoe collection</a><br />
                <a href="/luxury-clothes?classement=NEW_PRODUCTS">New clothing collection</a><br />
                <a href="/luxury-bags?classement=NEW_PRODUCTS">New bag collection</a><br />
                <br /><br /><br /><br />
                <div><a href="/luxury?classement=NEW_PRODUCTS">New arrivals this season</a> <i className="icon-flecheDroite"></i></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/trends-fashion?filterGender=f">Inspirations Women</a></div>
                <a href="/trends-fashion?tendance_id=33184">Summer fashion</a><br />
                <a href="/trends-fashion?tendance_id=33136">Striped clothing</a><br />
                <a href="/trends-fashion?tendance_id=33088">Boho style</a><br />
                <a href="/trends-fashion?tendance_id=33040">Flower mania</a><br />
                <div className="headerMenu_linkListTitle"><a href="/trends-fashion?filterGender=h">Inspirations Men</a></div>
                <a href="/trends-fashion?tendance_id=33208">Colormania</a><br />
                <a href="/trends-fashion?tendance_id=33160">Cool attitude</a><br />
                <a href="/trends-fashion?tendance_id=33112">Mix of textures</a><br />
                <a href="/trends-fashion?tendance_id=33064">New era</a><br />
                <a href="/gift-card" className="header_carteKdo" style={{ marginTop: 20 }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/header_menu_carteKdo.gif" alt="Give the gift of fashion" />
                  Gift card
                </a>
              </div>
            </div>
          </li>
          <li>
            <a href="/women">Women</a>
            <div id="menuFemme">
              <div>
                <div className="headerMenu_linkListTitle"><a href="/shoes-women">Women's Shoes</a></div>
                <a href="/Sandals-women-st-10217-10148-0.php"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Trainers-women-st-10217-10157-0.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Flip-flops-Slides-women-st-10217-10155-0.php"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
                <a href="/Flat-shoes-women-st-10217-10119-0.php"><i className="icon-ballerines"></i> Flat shoes</a><br />
                <a href="/Mules-Clogs-women-st-10217-10139-0.php"><i className="icon-mules"></i> Mules / Clogs</a><br />
                <a href="/Espadrilles-women-st-10217-10135-0.php"><i className="icon-espadrilles"></i> Espadrilles</a><br />
                <a href="/Slippers-women-st-10217-10141-0.php"><i className="icon-chaussons"></i> Slippers</a><br />
                <a href="/Court-shoes-women-st-10217-10134-0.php"><i className="icon-escarpins"></i> Court shoes</a><br />
                <a href="/Ankle-boots-women-st-10217-10127-0.php"><i className="icon-boots"></i> Ankle boots / Boots</a><br />
                <a href="/Boots-women-st-10217-10124-0.php"><i className="icon-bottes"></i> Boots</a><br />
                <a href="/Slip-ons-women-st-10217-10152-0.php"><i className="icon-slipon"></i> Slip ons</a><br />
                <a href="/Loafers-et-Boat-shoes-women-st-10217-10129-0.php"><i className="icon-mocassins"></i> Loafers & Boat shoes</a><br />
                <br />
                <div><a href="/shoes-women">All women's shoes <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/clothing-women">Women's clothes</a></div>
                <a href="/Coats-women-st-10617-10168-0.php"><i className="icon-manteaux"></i> Coats</a><br />
                <a href="/Fleece-women-st-10617-10801-0.php"><i className="icon-sweats"></i> Fleece</a><br />
                <a href="/Blouses-ET-Tunics-women-st-10617-10183-0.php"><i className="icon-blouses"></i> Blouses</a><br />
                <a href="/Trousers-women-st-10617-10179-0.php"><i className="icon-pantalons"></i> Trousers</a><br />
                <a href="/Dresses-women-st-10617-10515-0.php"><i className="icon-robes"></i> Dresses</a><br />
                <a href="/Jeans-women-st-10617-10176-0.php"><i className="icon-jeans"></i> Jeans</a><br />
                <a href="/Jackets-women-st-10617-10174-0.php"><i className="icon-vestes"></i> Jackets</a><br />
                <a href="/T-shirts-ET-Polo-shirts-women-st-10617-10170-0.php"><i className="icon-tshirt"></i> T-shirts & Polo shirts</a><br />
                <a href="/Jumpers-ET-Cardigans-women-st-10617-10171-0.php"><i className="icon-pulls"></i> Jumpers & Cardigans</a><br />
                <a href="/Dress-shirts-women-st-10617-10166-0.php"><i className="icon-chemises"></i> Dress shirts</a><br />
                <a href="/Joggers-ET-Tracksuits-women-st-10617-10997-0.php"><i className="icon-joggings"></i> Joggers & Tracksuits</a><br />
                <a href="/Skirts-women-st-10617-10508-0.php"><i className="icon-jupes"></i> Skirts</a><br />
                <br />
                <div><a href="/clothing-women">All women's clothing <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/Underwear-st-11474-0-women">Women's underwear</a></div>
                <a href="/Bras-women-st-11474-10191-0.php"><i className="icon-soutifs"></i> Bras</a><br />
                <a href="/Knickers-panties-and-other-botto-women-st-11474-11392-0.php"><i className="icon-slips"></i> Knickers/panties and other botto</a><br />
                <a href="/Other-types-of-lingerie-women-st-11474-11393-0.php"><i className="icon-underwear"></i> Other types of lingerie</a><br />
                <br />
                <div className="headerMenu_linkListTitle"><a href="/bags-women">Women's bags</a></div>
                <a href="/Handbags-women-st-10568-10160-0.php"><i className="icon-sacamain"></i> Handbags</a><br />
                <a href="/Shoulder-bags-women-st-10568-10147-0.php"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</a><br />
                <a href="/Rucksacks-women-st-10568-10162-0.php"><i className="icon-sacados"></i> Rucksacks</a><br />
                <a href="/Shopper-bags-women-st-10568-10674-0.php"><i className="icon-cabas"></i> Shopper bags</a><br />
                <a href="/Pouches-Clutches-women-st-10568-10677-0.php"><i className="icon-pochette"></i> Pouches / Clutches</a><br />
                <a href="/Suitcase-women-st-10568-10215-0.php"><i className="icon-valise"></i> Suitcase</a><br />
                <a href="/Travel-bags-women-st-10568-10213-0.php"><i className="icon-valise"></i> Travel bags</a><br />
                <br />
                <div><a href="/bags-women">All women's bags <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/shoes-sport-women">Sport</a></div>
                <a href="/Sports-shoes-women-st-2-10005-0.php"><i className="icon-sport"></i> Sports shoes</a><br />
                <a href="/Trainers-women-st-2-10157-0.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Flip-flops-Slides-women-st-2-10155-0.php"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
                <a href="/Sports-bags-women-st-2-10146-0.php"><i className="icon-sacsport"></i> Sports bags</a><br />
                <a href="/Shorts-women-st-2-10181-0.php"><i className="icon-bermudas"></i> Shorts</a><br />
                <br />
                <div className="headerMenu_linkListTitle"><a href="/luxury">Luxury</a></div>
                <a href="/Trainers-women-st-10641-10157-0.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Handbags-women-st-10641-10160-0.php"><i className="icon-sacamain"></i> Handbags</a><br />
                <a href="/Sandals-women-st-10641-10148-0.php"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Ankle-boots-women-st-10641-10127-0.php"><i className="icon-boots"></i> Ankle boots / Boots</a><br />
                <a href="/T-shirts-ET-Polo-shirts-women-st-10641-10170-0.php"><i className="icon-tshirt"></i> T-shirts & Polo shirts</a><br />
                <a href="/Shoulder-bags-women-st-10641-10147-0.php"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</a><br />
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/brands">Selected Brands</a></div>
                <a href="/birkenstock-women">BIRKENSTOCK</a><br />
                <a href="/Converse-b5-women">Converse</a><br />
                <a href="/Crocs-b508-women">Crocs</a><br />
                <a href="/Havaianas-b333-women">Havaianas</a><br />
                <a href="/Verbenas-b67684-women">Verbenas</a><br />
                <br />
                <div className="headerMenu_linkListTitle">Shop the selection</div>
                <a href="/large-sizes-women">Large sizes</a><br />
                <a href="/shoes-trendy-women">Streetwear</a><br />
                <a href="/shoes-ecofriendly-women"><i className="icon-eco" style={{ color: '#428863' }}></i> Ecofriendly</a><br />
                <div className="headerMenu_linkListTitle"><a href="/trends-fashion?filterGender=f">Inspirations</a></div>
                <a href="/gift-card" className="header_carteKdo" style={{ marginTop: 20 }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/header_menu_carteKdo.gif" alt="Give the gift of fashion" />
                  Gift card
                </a>
              </div>
            </div>
          </li>
          <li>
            <a href="/men">Men</a>
            <div id="menuHomme">
              <div>
                <div className="headerMenu_linkListTitle"><a href="/shoes-men">Men's Shoes</a></div>
                <a href="/Trainers-men-st-10218-10157-0.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Slippers-men-st-10218-10141-0.php"><i className="icon-chaussons"></i> Slippers</a><br />
                <a href="/Flip-flops-Slides-men-st-10218-10155-0.php"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
                <a href="/Espadrilles-men-st-10218-10135-0.php"><i className="icon-espadrilles"></i> Espadrilles</a><br />
                <a href="/Derby-shoes-et-Brogue-shoes-men-st-10218-10156-0.php"><i className="icon-derbies"></i> Derby shoes & Brogue shoes</a><br />
                <a href="/Loafers-et-Boat-shoes-men-st-10218-10129-0.php"><i className="icon-mocassins"></i> Loafers & Boat shoes</a><br />
                <a href="/Mules-Clogs-men-st-10218-10139-0.php"><i className="icon-mules"></i> Mules / Clogs</a><br />
                <a href="/Slip-ons-men-st-10218-10152-0.php"><i className="icon-slipon"></i> Slip ons</a><br />
                <a href="/Sports-shoes-men-st-10218-10005-0.php"><i className="icon-sport"></i> Sports shoes</a><br />
                <a href="/Ankle-boots-men-st-10218-10127-0.php"><i className="icon-boots"></i> Ankle boots / Boots</a><br />
                <a href="/Sandals-men-st-10218-10148-0.php"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Skate-shoes-men-st-10218-10150-0.php"><i className="icon-skate"></i> Skate shoes</a><br />
                <br />
                <div><a href="/shoes-men">All men's shoes <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/clothing-men">Men's clothes</a></div>
                <a href="/Coats-men-st-10617-10168-0.php"><i className="icon-manteaux"></i> Coats</a><br />
                <a href="/Jeans-men-st-10617-10176-0.php"><i className="icon-jeans"></i> Jeans</a><br />
                <a href="/T-shirts-ET-Polo-shirts-men-st-10617-10170-0.php"><i className="icon-tshirt"></i> T-shirts & Polo shirts</a><br />
                <a href="/Fleece-men-st-10617-10801-0.php"><i className="icon-sweats"></i> Fleece</a><br />
                <a href="/Jackets-men-st-10617-10174-0.php"><i className="icon-vestes"></i> Jackets</a><br />
                <a href="/Shorts-men-st-10617-10181-0.php"><i className="icon-bermudas"></i> Shorts</a><br />
                <a href="/Joggers-ET-Tracksuits-men-st-10617-10997-0.php"><i className="icon-joggings"></i> Joggers & Tracksuits</a><br />
                <a href="/Dress-shirts-men-st-10617-10166-0.php"><i className="icon-chemises"></i> Dress shirts</a><br />
                <a href="/Trousers-men-st-10617-10179-0.php"><i className="icon-pantalons"></i> Trousers</a><br />
                <a href="/Jumpers-ET-Cardigans-men-st-10617-10171-0.php"><i className="icon-pulls"></i> Jumpers & Cardigans</a><br />
                <a href="/Swimwear-men-st-10617-10193-0.php"><i className="icon-maillotsbain"></i> Swimwear</a><br />
                <a href="/Pyjamas-Nightgowns-men-st-10617-9988-0.php"><i className="icon-pyjamas"></i> Pyjamas / Nightgowns</a><br />
                <br />
                <div><a href="/clothing-men">All men's clothing <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/Underwear-st-11474-0-men">Men's underwear</a></div>
                <a href="/Boxer-shorts-men-st-11474-10185-0.php"><i className="icon-boxers"></i> Boxer shorts</a><br />
                <a href="/Boxers-men-st-11474-10187-0.php"><i className="icon-calecons"></i> Boxers</a><br />
                <a href="/Underpants-Brief-men-st-11474-10190-0.php"><i className="icon-slips"></i> Underpants / Brief</a><br />
                <br />
                <div className="headerMenu_linkListTitle"><a href="/bags-men">Men's bags</a></div>
                <a href="/Briefcases-men-st-10568-10683-0.php"><i className="icon-portedoc"></i> Briefcases</a><br />
                <a href="/Handbags-men-st-10568-10160-0.php"><i className="icon-sacamain"></i> Handbags</a><br />
                <a href="/Rucksacks-men-st-10568-10162-0.php"><i className="icon-sacados"></i> Rucksacks</a><br />
                <a href="/Pouches-Clutches-men-st-10568-10677-0.php"><i className="icon-pochette"></i> Pouches / Clutches</a><br />
                <a href="/Suitcase-men-st-10568-10215-0.php"><i className="icon-valise"></i> Suitcase</a><br />
                <a href="/Travel-bags-men-st-10568-10213-0.php"><i className="icon-valise"></i> Travel bags</a><br />
                <a href="/Shoulder-bags-men-st-10568-10147-0.php"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</a><br />
                <br />
                <div><a href="/bags-men">All men's bags <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/shoes-sport-men">Sport</a></div>
                <a href="/Sports-shoes-men-st-2-10005-0.php"><i className="icon-sport"></i> Sports shoes</a><br />
                <a href="/Trainers-men-st-2-10157-0.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Flip-flops-Slides-men-st-2-10155-0.php"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
                <a href="/Sports-bags-men-st-2-10146-0.php"><i className="icon-sacsport"></i> Sports bags</a><br />
                <a href="/Swimwear-men-st-2-10193-0.php"><i className="icon-maillotsbain"></i> Swimwear</a><br />
                <br />
                <div className="headerMenu_linkListTitle"><a href="/luxury">Luxury</a></div>
                <a href="/Trainers-men-st-10641-10157-0.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Briefcases-men-st-10641-10683-0.php"><i className="icon-portedoc"></i> Briefcases</a><br />
                <a href="/T-shirts-ET-Polo-shirts-men-st-10641-10170-0.php"><i className="icon-tshirt"></i> T-shirts & Polo shirts</a><br />
                <a href="/Fleece-men-st-10641-10801-0.php"><i className="icon-sweats"></i> Fleece</a><br />
                <a href="/Coats-men-st-10641-10168-0.php"><i className="icon-manteaux"></i> Coats</a><br />
                <a href="/Jackets-men-st-10641-10174-0.php"><i className="icon-vestes"></i> Jackets</a><br />
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/brands">Selected Brands</a></div>
                <a href="/Bamba-By-Victoria-b27461-men">Bamba By Victoria</a><br />
                <a href="/Dockers-by-Gerli-b968-men">Dockers by Gerli</a><br />
                <a href="/Giesswein-b243-men">Giesswein</a><br />
                <a href="/Havaianas-b333-men">Havaianas</a><br />
                <a href="/Josef-Seibel-b1925-men">Josef Seibel</a><br />
                <br />
                <div className="headerMenu_linkListTitle">Shop the selection</div>
                <a href="/large-sizes-men">Large sizes</a><br />
                <a href="/shoes-trendy-men">Streetwear</a><br />
                <a href="/shoes-ecofriendly-men"><i className="icon-eco" style={{ color: '#428863' }}></i> Ecofriendly</a><br />
                <div className="headerMenu_linkListTitle"><a href="/trends-fashion?filterGender=h">Inspirations</a></div>
                <a href="/gift-card" className="header_carteKdo" style={{ marginTop: 20 }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/header_menu_carteKdo.gif" alt="Give the gift of fashion" />
                  Gift card
                </a>
              </div>
            </div>
          </li>
          <li>
            <a href="/child">Children</a>
            <div id="menuEnfant">
              <div>
                <div className="headerMenu_linkListTitle"><a href="/infant">Baby (0-2 years)</a></div>
                <a href="/Trainers-st-32-10157.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Sandals-st-32-10148.php"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Ankle-boots-st-32-10127.php"><i className="icon-boots"></i> Ankle boots / Boots</a><br />
                <a href="/Slippers-st-32-10141.php"><i className="icon-chaussons"></i> Slippers</a><br />
                <a href="/Flat-shoes-st-32-10119.php"><i className="icon-ballerines"></i> Flat shoes</a><br />
                <a href="/T-shirts-ET-Polo-shirts-st-32-10170.php"><i className="icon-tshirt"></i> T-shirts & Polo shirts</a><br />
                <a href="/Sets-ET-Outfits-st-32-9990.php"> Sets & Outfits</a><br />
                <a href="/Coats-st-32-10168.php"><i className="icon-manteaux"></i> Coats</a><br />
                <br /><br /><br />
                <div><a href="/infant-shoes">All shoes <i className="icon-flecheDroite"></i></a></div>
                <div><a href="/infant-clothes">All clothing <i className="icon-flecheDroite"></i></a></div>
                <div><a href="/infant-bags">All bags <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/children">Children (2-12 years)</a></div>
                <a href="/Trainers-st-33-10157.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Sandals-st-33-10148.php"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Ankle-boots-st-33-10127.php"><i className="icon-boots"></i> Ankle boots / Boots</a><br />
                <a href="/Boots-st-33-10124.php"><i className="icon-bottes"></i> Boots</a><br />
                <a href="/Slippers-st-33-10141.php"><i className="icon-chaussons"></i> Slippers</a><br />
                <a href="/T-shirts-ET-Polo-shirts-st-33-10170.php"><i className="icon-tshirt"></i> T-shirts & Polo shirts</a><br />
                <a href="/Coats-st-33-10168.php"><i className="icon-manteaux"></i> Coats</a><br />
                <a href="/Fleece-st-33-10801.php"><i className="icon-sweats"></i> Fleece</a><br />
                <a href="/School-bags-st-33-10610.php"><i className="icon-cartable"></i> School bags</a><br />
                <a href="/Rucksacks-st-33-10162.php"><i className="icon-sacados"></i> Rucksacks</a><br />
                <br />
                <div><a href="/children-shoes">All shoes <i className="icon-flecheDroite"></i></a></div>
                <div><a href="/children-clothes">All clothing <i className="icon-flecheDroite"></i></a></div>
                <div><a href="/children-bags">All bags <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/teens">Teens (12-16 years)</a></div>
                <a href="/Trainers-st-34-10157.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Sandals-st-34-10148.php"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Flip-flops-Slides-st-34-10155.php"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
                <a href="/Espadrilles-st-34-10135.php"><i className="icon-espadrilles"></i> Espadrilles</a><br />
                <a href="/Flat-shoes-st-34-10119.php"><i className="icon-ballerines"></i> Flat shoes</a><br />
                <a href="/T-shirts-ET-Polo-shirts-st-34-10170.php"><i className="icon-tshirt"></i> T-shirts & Polo shirts</a><br />
                <a href="/Fleece-st-34-10801.php"><i className="icon-sweats"></i> Fleece</a><br />
                <a href="/Coats-st-34-10168.php"><i className="icon-manteaux"></i> Coats</a><br />
                <a href="/Handbags-st-34-10160.php"><i className="icon-sacamain"></i> Handbags</a><br />
                <a href="/Rucksacks-st-34-10162.php"><i className="icon-sacados"></i> Rucksacks</a><br />
                <br />
                <div><a href="/teens-shoes">All shoes <i className="icon-flecheDroite"></i></a></div>
                <div><a href="/teens-clothes">All clothing <i className="icon-flecheDroite"></i></a></div>
                <div><a href="/teens-bags">All bags <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/brands">Selected Brands</a></div>
                <a href="/Biomecanics-b52797-children">Biomecanics</a><br />
                <a href="/Citrouille-et-Compagnie-b1154-children">Citrouille et Compagnie</a><br />
                <a href="/Converse-b5-children">Converse</a><br />
                <a href="/Easy-Peasy-b7936-children">Easy Peasy</a><br />
                <a href="/GBB-b487-children">GBB</a><br />
                <a href="/Geox-b40-children">Geox</a><br />
                <a href="/Gola-b73-children">Gola</a><br />
                <a href="/Kickers-b65-children">Kickers</a><br />
                <a href="/Little-Mary-b806-children">Little Mary</a><br />
                <a href="/Minibel-b86408-children">Minibel</a><br />
                <a href="/Puma-b36-children">Puma</a><br />
                <a href="/Tartine-Et-Chocolat-b1908-children">Tartine Et Chocolat</a><br />
                <a href="/adidas-children">adidas</a><br />
                <div><a href="/brands?gender=K">All brands for Children <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle">Brand focus</div>
                <a href="/Easy-Peasy-b7936.php">
                  <img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/header_kids_7936---20260507.jpg" alt="Easy Peasy" />
                </a>
                <a href="/gift-card" className="header_carteKdo" style={{ marginTop: 20 }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/header_menu_carteKdo.gif" alt="Give the gift of fashion" />
                  Gift card
                </a>
              </div>
            </div>
          </li>
          <li>
            <a href="/brands" id="headerMenuBrand">480 Brands</a>
            <div id="menuBrand">
              <ul>
                <li>
                  <p className="menuBrandDiv">Top 100</p>
                  <div id="topBrand">
                    <div className="listBrand">
                      <span className="brandLetter">A</span><br />
                      <a href="/adidas">adidas</a><br />
                      <a href="/Armistice-b43017">Armistice</a><br />
                      <a href="/Art-of-Soule-b754">Art of Soule</a><br />
                      <span className="brandLetter">B</span><br />
                      <a href="/birkenstock" className="bestBrand">BIRKENSTOCK</a><br />
                      <a href="/BOTD-b29549" className="bestBrand">BOTD</a><br />
                      <a href="/Bamba-By-Victoria-b27461">Bamba By Victoria</a><br />
                      <a href="/Betty-London-b939" className="bestBrand">Betty London</a><br />
                      <a href="/Biomecanics-b52797">Biomecanics</a><br />
                      <a href="/Buffalo-b22">Buffalo</a><br />
                      <span className="brandLetter">C</span><br />
                      <a href="/Cacatoes-b86127">Cacatoès</a><br />
                      <a href="/Carlington-b472" className="bestBrand">Carlington</a><br />
                      <a href="/Casual-Attitude-b985" className="bestBrand">Casual Attitude</a><br />
                      <a href="/Cetti-b88631">Cetti</a><br />
                      <a href="/Chattawak-b47356">Chattawak</a><br />
                      <a href="/Citrouille-et-Compagnie-b1154" className="bestBrand">Citrouille et Compagnie</a><br />
                      <a href="/Clarks-b21">Clarks</a><br />
                      <a href="/Converse-b5" className="bestBrand">Converse</a><br />
                      <a href="/Cosmo-Paris-b354">Cosmo Paris</a><br />
                      <a href="/Crocs-b508">Crocs</a><br />
                      <span className="brandLetter">D</span><br />
                    </div>
                    <div className="listBrand">
                      <a href="/Dockers-by-Gerli-b968">Dockers by Gerli</a><br />
                      <a href="/Dorking-b680">Dorking</a><br />
                      <a href="/Dream-in-Green-b940" className="bestBrand">Dream in Green</a><br />
                      <span className="brandLetter">E</span><br />
                      <a href="/Easy-Peasy-b7936" className="bestBrand">Easy Peasy</a><br />
                      <a href="/El-Naturalista-b43">El Naturalista</a><br />
                      <span className="brandLetter">F</span><br />
                      <a href="/Fericelli-b984" className="bestBrand">Fericelli</a><br />
                      <a href="/Fluchos-b678">Fluchos</a><br />
                      <a href="/Fly-London-b474">Fly London</a><br />
                      <a href="/Freeman-T.Porter-b1383">Freeman T.Porter</a><br />
                      <span className="brandLetter">G</span><br />
                      <a href="/G-Star-Raw-b1285">G-Star Raw</a><br />
                      <a href="/GBB-b487" className="bestBrand">GBB</a><br />
                      <a href="/Geox-b40">Geox</a><br />
                      <a href="/Giesswein-b243">Giesswein</a><br />
                      <a href="/Gola-b73">Gola</a><br />
                      <a href="/Guess-b775">Guess</a><br />
                      <span className="brandLetter">H</span><br />
                      <a href="/Havaianas-b333">Havaianas</a><br />
                      <a href="/Hispanitas-b691">Hispanitas</a><br />
                      <a href="/hummel-b957">hummel</a><br />
                    </div>
                    <div className="listBrand">
                      <span className="brandLetter">I</span><br />
                      <a href="/Ipanema-b1514">Ipanema</a><br />
                      <a href="/Irregular-Choice-b69">Irregular Choice</a><br />
                      <span className="brandLetter">J</span><br />
                      <a href="/JB-Martin-b108" className="bestBrand">JB Martin</a><br />
                      <a href="/JOTT-b58125">JOTT</a><br />
                      <a href="/Jack-ET-Jones-b1483">Jack & Jones</a><br />
                      <a href="/Josef-Seibel-b1925" className="bestBrand">Josef Seibel</a><br />
                      <span className="brandLetter">K</span><br />
                      <a href="/Kangaroos-b832">Kangaroos</a><br />
                      <a href="/Kickers-b65">Kickers</a><br />
                      <span className="brandLetter">L</span><br />
                      <a href="/Laura-Vita-b66846">Laura Vita</a><br />
                      <a href="/Le-Tanneur-b428">Le Tanneur</a><br />
                      <a href="/Lemon-Jelly-b7085">Lemon Jelly</a><br />
                      <a href="/Les-Petites-Bombes-st-11228-0">Les Petites Bombes</a><br />
                      <a href="/Little-Mary-b806" className="bestBrand">Little Mary</a><br />
                      <a href="/Lloyd-b1913">Lloyd</a><br />
                      <span className="brandLetter">M</span><br />
                      <a href="/MTNG-b1371">MTNG</a><br />
                      <a href="/Marco-Tozzi-b1344">Marco Tozzi</a><br />
                      <a href="/Meindl-b1032">Meindl</a><br />
                      <a href="/Minibel-b86408">Minibel</a><br />
                    </div>
                    <div className="listBrand">
                      <a href="/Moony-Mood-b551" className="bestBrand">Moony Mood</a><br />
                      <span className="brandLetter">P</span><br />
                      <a href="/Pellet-b1526" className="bestBrand">Pellet</a><br />
                      <a href="/Philippe-Model-b49766">Philippe Model</a><br />
                      <a href="/Primigi-b1163">Primigi</a><br />
                      <a href="/Puma-b36">Puma</a><br />
                      <span className="brandLetter">S</span><br />
                      <a href="/Schott-b1463">Schott</a><br />
                      <a href="/So-Size-b1542" className="bestBrand">So Size</a><br />
                      <a href="/Superga-b115">Superga</a><br />
                      <span className="brandLetter">T</span><br />
                      <a href="/TBS-b1165" className="bestBrand">TBS</a><br />
                      <a href="/Tamaris-b595">Tamaris</a><br />
                      <a href="/Tann-s-b997">Tann's</a><br />
                      <a href="/Tartine-Et-Chocolat-b1908">Tartine Et Chocolat</a><br />
                      <a href="/The-North-Face-b627">The North Face</a><br />
                      <a href="/Tommy-Hilfiger-st-11221-0">Tommy Hilfiger</a><br />
                      <a href="/Toms-b28045">Toms</a><br />
                      <span className="brandLetter">U</span><br />
                      <a href="/Unisa-b233">Unisa</a><br />
                      <span className="brandLetter">V</span><br />
                      <a href="/Vanessa-Wu-b60109">Vanessa Wu</a><br />
                      <a href="/Vans-b52">Vans</a><br />
                    </div>
                    <div className="listBrand">
                      <a href="/Verbenas-b67684">Verbenas</a><br />
                      <span className="brandLetter">Y</span><br />
                      <a href="/YOKONO-b71899">YOKONO</a><br />
                      <a href="/Yurban-b1893" className="bestBrand">Yurban</a><br />
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </li>
          <li className="autrementLi"><a href="/operation-autrement">Ecofriendly fashion </a>
            <div id="menuAutre">
              <div>
                <div className="headerMenu_linkListTitle"><a href="/shoes-ecofriendly"><i className="icon-eco" style={{ color: '#428863' }}></i> Ecofriendly</a></div>
                <a href="/Slippers-st-520-10141.php"><i className="icon-chaussons"></i> Slippers</a><br />
                <a href="/Sandals-st-520-10148.php"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Trainers-st-520-10157.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Flip-flops-Slides-st-520-10155.php"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
                <a href="/Espadrilles-st-520-10135.php"><i className="icon-espadrilles"></i> Espadrilles</a><br />
                <a href="/T-shirts-ET-Polo-shirts-st-520-10170.php"><i className="icon-tshirt"></i> T-shirts & Polo shirts</a><br />
                <a href="/Flat-shoes-st-520-10119.php"><i className="icon-ballerines"></i> Flat shoes</a><br />
                <a href="/Mules-Clogs-st-520-10139.php"><i className="icon-mules"></i> Mules / Clogs</a><br />
                <a href="/Slip-ons-st-520-10152.php"><i className="icon-slipon"></i> Slip ons</a><br />
                <a href="/Jeans-st-520-10176.php"><i className="icon-jeans"></i> Jeans</a><br />
                <a href="/Derby-shoes-et-Brogue-shoes-st-520-10156.php"><i className="icon-derbies"></i> Derby shoes & Brogue shoes</a><br />
                <div><a href="/shoes-ecofriendly">All styles <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <a href="/Dream-in-Green-b940.php" style={{ marginRight: 20 }}><img src="/images/header_autrement_brands_940.jpg" alt="Dream in Green" /></a>
                <a href="/Easy-Peasy-b7936.php"><img src="/images/header_autrement_brands_7936.jpg" alt="Easy Peasy" /></a>
              </div>
            </div>
          </li>
          <li><a href="/sneakers">SNEAKERS</a>
            <div id="menuSneakers">
              <div><div className="headerMenu_linkListTitle"><a href="/sneakers-brand337">See all styles <i className="icon-flecheDroite"></i></a></div></div>
              <div>
                <div style={{ textAlign: 'center' }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/logo-marque-63.jpg" alt="Asics" />
                </div>
                <a href="/model-67722287-Asics-GEL-VENTURE">Gel-venture 6 Gs</a><br />
                <a href="/model-67579103-Asics-VENTURE">Venture 6 Gs</a><br />
                <a href="/model-67265364-Asics-Gel-1130">Gel-1130 Gs</a><br />
                <a href="/model-67556264-Asics-QUANTUM">Gel-quantum Lyte Ii </a><br />
                <div className="headerMenu_linkListTitle"><a href="/sneakers-brand63">See all styles <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div style={{ textAlign: 'center' }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/logo-marque-4.jpg" alt="Nike" />
                </div>
                <a href="/model-3498-Nike-Air-Max">Air Max Excee</a><br />
                <a href="/model-66670422-Nike-WEARALLDAY">Wearallday</a><br />
                <a href="/model-66703883-Nike-PICO-5-TD">Pico 5 Td</a><br />
                <a href="/model-66733899-Nike-Court-Royale-2">Court Royale 2</a><br />
                <div className="headerMenu_linkListTitle"><a href="/sneakers-brand4">See all styles <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div style={{ textAlign: 'center' }}>
                  <img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/logo-marque-59.jpg" alt="Saucony" />
                </div>
                <a href="/model-65843669-Saucony-JAZZ-ORIGINAL">Jazz Original</a><br />
                <a href="/model-65909457-Saucony-JAZZ">Jazz Court</a><br />
                <a href="/model-65843673-Saucony-Shadow-5000">Shadow 5000</a><br />
                <a href="/model-67559135-Saucony-Progrid-Omni-9">Progrid Omni 9</a><br />
                <div className="headerMenu_linkListTitle"><a href="/sneakers-brand59">See all styles <i className="icon-flecheDroite"></i></a></div>
              </div>
            </div>
          </li>
          <li><a href="/shoes-sport">Sport</a>
            <div id="menuSport">
              <div>
                <div className="headerMenu_linkListTitle"><a href="/shoes-sport">Categories</a></div>
                <a href="/Sports-shoes-st-2-10005"><i className="icon-sport"></i> Sports shoes</a><br />
                <a href="/Trainers-st-2-10157"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Slip-ons-st-2-10152"><i className="icon-slipon"></i> Slip ons</a><br />
                <a href="/Flip-flops-Slides-st-2-10155"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
                <a href="/Sports-bags-st-2-10146"><i className="icon-sacsport"></i> Sports bags</a><br />
                <a href="/Sandals-st-2-10148"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Shorts-st-2-10181"><i className="icon-bermudas"></i> Shorts</a><br />
                <a href="/Sport-bras-st-2-11056"><i className="icon-brassieres"></i> Sport bras</a><br />
                <a href="/Swimwear-st-2-10193"><i className="icon-maillotsbain"></i> Swimwear</a><br />
                <div><a href="/shoes-sport">All styles <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div>
                  <a href="/Trail-st-12309-0"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/branding/U2_responsive/images/headerMenu_12309.jpg" alt="Trail" /><br />Trail</a>
                </div>
                <div>
                  <a href="/selection-indoor-sports-trainers-402"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/branding/U2_responsive/images/headerMenu_402.jpg" alt="Indoor sports trainers" /><br />Indoor sports trainers</a>
                </div>
                <div>
                  <a href="/selection-fitness-training-405"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/branding/U2_responsive/images/headerMenu_405.jpg" alt="Fitness / Training" /><br />Fitness / Training</a>
                </div>
                <div>
                  <a href="/selection-tennis-403"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/branding/U2_responsive/images/headerMenu_403.jpg" alt="Tennis" /><br />Tennis</a>
                </div>
              </div>
            </div>
          </li>
          <li><a href="/clearance">Outlet %</a>
            <div id="menuPrixdoux">
              <div>
                <div className="headerMenu_linkListTitle"><a href="/clearance-women">Women</a></div>
                <a href="/Trainers-women-st-868-10157-0.php"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Sandals-women-st-868-10148-0.php"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Flip-flops-Slides-women-st-868-10155-0.php"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
                <a href="/Slippers-women-st-868-10141-0.php"><i className="icon-chaussons"></i> Slippers</a><br />
                <a href="/Ankle-boots-women-st-868-10127-0.php"><i className="icon-boots"></i> Ankle boots / Boots</a><br />
                <a href="/Coats-women-st-868-10168-0.php"><i className="icon-manteaux"></i> Coats</a><br />
                <a href="/Blouses-ET-Tunics-women-st-868-10183-0.php"><i className="icon-blouses"></i> Blouses</a><br />
                <a href="/Fleece-women-st-868-10801-0.php"><i className="icon-sweats"></i> Fleece</a><br />
                <a href="/Handbags-women-st-868-10160-0.php"><i className="icon-sacamain"></i> Handbags</a><br />
                <a href="/Shoulder-bags-women-st-868-10147-0.php"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</a><br />
                <a href="/Rucksacks-women-st-868-10162-0.php"><i className="icon-sacados"></i> Rucksacks</a><br />
                <div><a href="/clearance-women-shoes">All women's shoes <i className="icon-flecheDroite"></i></a></div>
                <div><a href="/clearance-women-clothes">See all the clothing for women <i className="icon-flecheDroite"></i></a></div>
                <div><a href="/clearance-women-bags">All women's bags <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/clearance-men">Men</a></div>
                <a href="/Flip-flops-Slides-men-st-868-10155-0.php"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
              </div>
            </div>
          </li>
          <li><a href="/exclusives">Exclusives</a>
            <div id="menuExclu">
              <div>
                <div><a href="/Betty-London-b939"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_939---20260507.jpg" alt="Betty London" /></a></div>
                <div><a href="/Casual-Attitude-b985"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_985---20260507.jpg" alt="Casual Attitude" /></a></div>
              </div>
              <div>
                <div><a href="/Moony-Mood-b551"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_551---20260507.jpg" alt="Moony Mood" /></a></div>
                <div><a href="/Dream-in-Green-b940"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_940---20260507.jpg" alt="Dream in Green" /></a></div>
              </div>
              <div>
                <div><a href="/Fericelli-b984"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_984---20260507.jpg" alt="Fericelli" /></a></div>
                <div><a href="/Yurban-b1893"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_1893---20260507.jpg" alt="Yurban" /></a></div>
              </div>
              <div>
                <div><a href="/Carlington-b472"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_472---20260507.jpg" alt="Carlington" /></a></div>
                <div><a href="/BOTD-b29549"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_29549---20260507.jpg" alt="BOTD" /></a></div>
              </div>
              <div>
                <div><a href="/Citrouille-et-Compagnie-b1154"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_1154---20260507.jpg" alt="Citrouille et Compagnie" /></a></div>
                <div><a href="/So-Size-b1542"><img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images/marques/headerMenu_1542---20260507.jpg" alt="So Size" /></a></div>
              </div>
            </div>
          </li>
          <li><a href="/luxury">Luxury</a>
            <div id="menuLuxe">
              <div>
                <div className="headerMenu_linkListTitle"><a href="/brands?type=2">Selected Brands</a></div>
                <a href="/ARIZONA-LOVE-b88825">ARIZONA LOVE</a><br />
                <a href="/Anthology-Paris-b88827">Anthology Paris</a><br />
                <a href="/Armani-Exchange-st-11503-0">Armani Exchange</a><br />
                <a href="/Armani-jeans-b33342">Armani jeans</a><br />
                <a href="/hugo-boss">BOSS</a><br />
                <a href="/Blauer-b89141">Blauer</a><br />
                <a href="/Calvin-Klein-Jeans-b403">Calvin Klein Jeans</a><br />
                <a href="/Casadei-b899">Casadei</a><br />
                <a href="/Coach-b59002">Coach</a><br />
                <a href="/Emporio-Armani-st-11503-0">Emporio Armani</a><br />
                <a href="/Emporio-Armani-EA7-st-11503-0">Emporio Armani EA7</a><br />
                <a href="/Le-Tanneur-b428">Le Tanneur</a><br />
                <a href="/Philippe-Model-b49766">Philippe Model</a><br />
                <div><a href="/brands?type=2">All luxury brands <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/luxury-shoes">Shoes <i className="icon-flecheDroite"></i></a></div>
                <a href="/Trainers-st-10641-10157"><i className="icon-sneakers"></i> Trainers</a><br />
                <a href="/Sandals-st-10641-10148"><i className="icon-sandales"></i> Sandals</a><br />
                <a href="/Ankle-boots-st-10641-10127"><i className="icon-boots"></i> Ankle boots / Boots</a><br />
                <a href="/Loafers-et-Boat-shoes-st-10641-10129"><i className="icon-mocassins"></i> Loafers & Boat shoes</a><br />
                <a href="/Mules-Clogs-st-10641-10139"><i className="icon-mules"></i> Mules / Clogs</a><br />
                <a href="/Boots-st-10641-10124"><i className="icon-bottes"></i> Boots</a><br />
                <a href="/Slippers-st-10641-10141"><i className="icon-chaussons"></i> Slippers</a><br />
                <a href="/Court-shoes-st-10641-10134"><i className="icon-escarpins"></i> Court shoes</a><br />
                <a href="/Flat-shoes-st-10641-10119"><i className="icon-ballerines"></i> Flat shoes</a><br />
                <a href="/Flip-flops-Slides-st-10641-10155"><i className="icon-tongs"></i> Flip-flops / Slides</a><br />
                <a href="/Espadrilles-st-10641-10135"><i className="icon-espadrilles"></i> Espadrilles</a><br />
                <a href="/Derby-shoes-et-Brogue-shoes-st-10641-10156"><i className="icon-derbies"></i> Derby shoes & Brogue shoes</a><br />
                <a href="/Slip-ons-st-10641-10152"><i className="icon-slipon"></i> Slip ons</a><br />
                <div><a href="/luxury-shoes">All luxury shoes <i className="icon-flecheDroite"></i></a></div>
              </div>
              <div>
                <div className="headerMenu_linkListTitle"><a href="/luxury-bags">Leather goods <i className="icon-flecheDroite"></i></a></div>
                <a href="/Briefcases-st-10641-10683"><i className="icon-portedoc"></i> Briefcases</a><br />
                <a href="/Handbags-st-10641-10160"><i className="icon-sacamain"></i> Handbags</a><br />
                <a href="/Shoulder-bags-st-10641-10147"><i className="icon-bandouliere"></i> Messenger / Shoulder bags</a><br />
                <a href="/Pouches-Clutches-st-10641-10677"><i className="icon-pochette"></i> Pouches / Clutches</a><br />
                <a href="/Shopper-bags-st-10641-10674"><i className="icon-cabas"></i> Shopper bags</a><br />
                <a href="/Wallet-Purse-st-10641-10201"><i className="icon-portefeuille"></i> Wallets / Purses</a><br />
                <a href="/Rucksacks-st-10641-10162"><i className="icon-sacados"></i> Rucksacks</a><br />
                <a href="/Sports-bags-st-10641-10146"><i className="icon-sacsport"></i> Sports bags</a><br />
                <a href="/Travel-bags-st-10641-10213"><i className="icon-valise"></i> Travel bags</a><br />
                <a href="/Vanity-bags-Toiletry-bags-st-10641-10673"><i className="icon-vanity"></i> Vanity bags/ Toiletry bags</a><br />
                <a href="/Suitcase-st-10641-10215"><i className="icon-valise"></i> Suitcase</a><br />
                <div><a href="/luxury-bags">All luxury leather goods <i className="icon-flecheDroite"></i></a></div>
              </div>
              <img className="lazyHeader" src="/images/trans.gif" data-original="https://imgext.spartoo.net/images//headerMenu_luxe.jpg" alt="" style={{ margin: '25px 0 0 50px', alignSelf: 'baseline' }} />
            </div>
          </li>
          <div style={{ width: 'calc((100% - 1200px)/2)' }}></div>
        </ul>
      </nav>
    </>
  )
}

export default Header
