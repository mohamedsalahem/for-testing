import { SEOHead } from '../components/SEOHead'

function ReturnsPage() {
  return (
    <>
    <SEOHead title="Returns & Exchanges" description="Learn about our returns and exchanges policy." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Returns & Refunds</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>Return Policy</h2>
            <p>
              You have 30 days from the date of delivery to return your items. Returns are free for all orders. Items must be unworn, in their original packaging, with all tags attached.
            </p>
            <h2>How to Return</h2>
            <ol>
              <li>Log in to your account and go to "My Orders"</li>
              <li>Select the items you wish to return</li>
              <li>Print the prepaid return label</li>
              <li>Pack the items securely and attach the label</li>
              <li>Drop off at the designated shipping carrier</li>
            </ol>
            <h2>Refunds</h2>
            <p>
              Refunds are processed within 3-5 business days after we receive your return. The amount will be credited to your original payment method. You will receive an email confirmation once your refund has been processed.
            </p>
            <h2>Exchanges</h2>
            <p>
              We do not offer direct exchanges. If you need a different size or color, please return the unwanted item and place a new order.
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default ReturnsPage
