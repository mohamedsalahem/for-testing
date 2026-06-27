import { SEOHead } from '../components/SEOHead'

function FAQPage() {
  return (
    <>
    <SEOHead title="Frequently Asked Questions" description="Find answers to commonly asked questions about shopping at Family Spirit." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>FAQ : Your questions, our answers</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <div className="blocLevel1">
              <h2 className="h2level"><i className="icon-flecheDroite"></i> Orders</h2>
              <div className="blocLevel2">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> How do I place an order?</h3>
                <div className="blocLevel5">
                  Browse our catalog, select your items, choose your size and color, and click "Add to shopping bag". When you are ready, proceed to checkout, enter your delivery details, and confirm your order.
                </div>
              </div>
              <div className="blocLevel2">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> What payment methods do you accept?</h3>
                <div className="blocLevel5">
                  We accept Visa, Mastercard, American Express, PayPal, and bank transfers. All transactions are secured with SSL encryption.
                </div>
              </div>
            </div>

            <div className="blocLevel1">
              <h2 className="h2level"><i className="icon-flecheDroite"></i> Shipping</h2>
              <div className="blocLevel2">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> How long does delivery take?</h3>
                <div className="blocLevel5">
                  Standard delivery takes 5-7 business days. Express delivery takes 2-3 business days. Delivery times are calculated from the date of dispatch.
                </div>
              </div>
              <div className="blocLevel2">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> Do you ship internationally?</h3>
                <div className="blocLevel5">
                  Yes, we ship to most countries worldwide. Shipping costs and delivery times vary depending on the destination. You can see the exact cost at checkout.
                </div>
              </div>
            </div>

            <div className="blocLevel1">
              <h2 className="h2level"><i className="icon-flecheDroite"></i> Returns</h2>
              <div className="blocLevel2">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> What is your return policy?</h3>
                <div className="blocLevel5">
                  You have 30 days from the delivery date to return your items. Items must be unworn, in their original packaging, with all tags attached. Returns are free for all orders.
                </div>
              </div>
              <div className="blocLevel2">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> How do I return an item?</h3>
                <div className="blocLevel5">
                  Log in to your account, go to "My Orders", select the items you want to return, and follow the instructions to generate your prepaid return label.
                </div>
              </div>
            </div>

            <div className="blocLevel1">
              <h2 className="h2level"><i className="icon-flecheDroite"></i> Account</h2>
              <div className="blocLevel2">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> How do I create an account?</h3>
                <div className="blocLevel5">
                  Click on "Sign in" at the top of the page, then select "Create an account". Fill in your details and confirm your email address to start shopping.
                </div>
              </div>
              <div className="blocLevel2">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> I forgot my password</h3>
                <div className="blocLevel5">
                  Click on "Forgot your password?" on the login page. Enter your email address and we will send you a link to reset your password.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default FAQPage
