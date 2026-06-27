import { SEOHead } from '../components/SEOHead'

function MarketplacePage() {
  return (
    <>
    <SEOHead title="Marketplace" description="Discover our marketplace of brands and products." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Marketplace</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>Sell on Family Spirit</h2>
            <p>
              Join our marketplace and reach millions of fashion-conscious customers. We offer a seamless platform for brands and retailers to showcase their products alongside our curated collection.
            </p>

            <h2>Why sell with us?</h2>
            <p>
              <b>Reach:</b> Our platform attracts thousands of visitors daily, looking for the latest footwear, bags, and accessories.<br />
              <b>Simplicity:</b> Easy product listing management, order processing, and fulfillment support.<br />
              <b>Support:</b> Dedicated account managers to help you grow your business on our platform.
            </p>

            <h2>Requirements</h2>
            <p>
              To become a marketplace seller, you must be a registered business with authentic products. We review all applications to ensure quality and authenticity.
            </p>

            <h2>Interested?</h2>
            <p>
              Contact our partnerships team at marketplace@familyspirit.com to start the onboarding process.
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default MarketplacePage
