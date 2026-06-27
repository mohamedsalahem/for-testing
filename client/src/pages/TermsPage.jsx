import { SEOHead } from '../components/SEOHead'

function TermsPage() {
  return (
    <>
    <SEOHead title="Terms & Conditions" description="Read the terms and conditions for using Family Spirit." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Terms & Conditions</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>1. General Information</h2>
            <p>
              These Terms and Conditions govern your use of the Family Spirit website. By accessing or using our site, you agree to be bound by these terms.
            </p>

            <h2>2. Products and Orders</h2>
            <p>
              All products displayed on our website are subject to availability. We reserve the right to discontinue any product at any time. Prices are subject to change without notice.
            </p>
            <p>
              When you place an order, you will receive an acknowledgment email confirming receipt. A contract is formed when we send you the order confirmation email.
            </p>

            <h2>3. Pricing and Payment</h2>
            <p>
              All prices are displayed in USD and include applicable taxes. Shipping costs are additional and will be clearly displayed at checkout. We accept major credit cards and PayPal.
            </p>

            <h2>4. Shipping and Delivery</h2>
            <p>
              We aim to dispatch all orders within 1-2 business days. Delivery times are estimates and not guaranteed. Risk of loss passes to you upon delivery.
            </p>

            <h2>5. Returns and Refunds</h2>
            <p>
              You have 30 days from the date of delivery to return items. Items must be unused and in original condition. Refunds are processed within 5-10 business days after we receive your return.
            </p>

            <h2>6. Privacy</h2>
            <p>
              Your personal data is collected and processed in accordance with our Privacy Policy. We do not share your information with third parties without your consent.
            </p>

            <h2>7. Limitation of Liability</h2>
            <p>
              We are not liable for any indirect, incidental, or consequential damages arising from your use of our site or products. Our total liability is limited to the purchase price of the products.
            </p>

            <h2>8. Contact</h2>
            <p>
              For any questions regarding these terms, please contact our customer service team.
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default TermsPage
