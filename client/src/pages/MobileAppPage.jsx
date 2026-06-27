import { SEOHead } from '../components/SEOHead'

function MobileAppPage() {
  return (
    <>
    <SEOHead title="Mobile App" description="Download the Family Spirit mobile app for iOS and Android." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Mobile Application</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>Shop on the Go</h2>
            <p>
              Download the Family Spirit app and enjoy a seamless shopping experience wherever you are. Browse our latest collections, track your orders, and receive exclusive app-only offers.
            </p>

            <h2>Features</h2>
            <p>
              <b>Easy browsing:</b> Browse thousands of products with intuitive navigation and powerful search filters.<br />
              <b>Secure checkout:</b> Fast and secure payment with multiple payment options.<br />
              <b>Order tracking:</b> Real-time updates on your order status and delivery.<br />
              <b>Push notifications:</b> Stay informed about sales, new arrivals, and exclusive deals.<br />
              <b>Wishlist sync:</b> Your favourites are synced across all your devices.
            </p>

            <h2>Download</h2>
            <p>
              The Family Spirit app is available for both iOS and Android devices.
            </p>
            <p>
              <b>iOS:</b> Available on the App Store<br />
              <b>Android:</b> Available on Google Play
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default MobileAppPage
