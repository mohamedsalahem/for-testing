import { SEOHead } from '../components/SEOHead'

function HelpPage() {
  return (
    <>
    <SEOHead title="Help & Support" description="Get help and support for your Family Spirit shopping experience." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Help & Contact</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <div className="blocLevel1" id="level1_1">
              <h2 className="h2level"><i className="icon-flecheDroite"></i> Before your order</h2>
              <div className="blocLevel2" id="level2_1">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> How can I find my size?</h3>
                <div className="blocLevel5">
                  Each product has a size guide available on the product page. You can also refer to the brand's specific sizing chart by clicking on the "Size guide" link. If you are unsure between two sizes, we recommend choosing the larger size.
                </div>
              </div>
              <div className="blocLevel2" id="level2_2">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> Is it safe to order online?</h3>
                <div className="blocLevel5">
                  Yes, our site uses SSL encryption to protect your personal and payment information. Your data is processed securely and never shared with third parties.
                </div>
              </div>
            </div>

            <div className="blocLevel1" id="level1_2">
              <h2 className="h2level"><i className="icon-flecheDroite"></i> My orders</h2>
              <div className="blocLevel2" id="level2_3">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> How can I track my order?</h3>
                <div className="blocLevel5">
                  Once your order has been dispatched, you will receive an email with a tracking link. You can also track your order from your customer account under "My Orders".
                </div>
              </div>
              <div className="blocLevel2" id="level2_4">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> Can I cancel or modify my order?</h3>
                <div className="blocLevel5">
                  You can cancel your order within 1 hour of placing it by contacting our customer service. Once the order has been prepared, it cannot be modified or cancelled.
                </div>
              </div>
            </div>

            <div className="blocLevel1" id="level1_3">
              <h2 className="h2level"><i className="icon-flecheDroite"></i> Delivery</h2>
              <div className="blocLevel2" id="level2_5">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> What are the delivery options?</h3>
                <div className="blocLevel5">
                  We offer standard delivery (5-7 business days) and express delivery (2-3 business days). Free standard delivery on orders over $50.
                </div>
              </div>
            </div>

            <div className="blocLevel1" id="level1_4">
              <h2 className="h2level"><i className="icon-flecheDroite"></i> Returns & Refunds</h2>
              <div className="blocLevel2" id="level2_6">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> How do I return a product?</h3>
                <div className="blocLevel5">
                  You have 30 days from receipt to return your items. Simply log in to your account, select the order and items you wish to return, and print the prepaid return label. Returns are free.
                </div>
              </div>
              <div className="blocLevel2" id="level2_7">
                <h3 className="h3level"><i className="icon-flecheDroite"></i> When will I receive my refund?</h3>
                <div className="blocLevel5">
                  Refunds are processed within 3-5 business days after we receive your return. The amount will be credited to your original payment method.
                </div>
              </div>
            </div>
          </div>

          <div className="showHelpForm">
            <i className="icon-flecheDroite"></i>
            <a href="/contact">If you need more information, click here to contact our customer service centre</a>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default HelpPage
