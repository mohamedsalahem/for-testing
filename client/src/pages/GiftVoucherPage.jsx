import { SEOHead } from '../components/SEOHead'

function GiftVoucherPage() {
  return (
    <>
    <SEOHead title="Gift Cards & Vouchers" description="Purchase gift cards and vouchers for Family Spirit." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Give the gift of fashion</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <p>
              A Family Spirit gift card is the perfect present for any occasion. Choose an amount from $30 to $150 and let your loved ones pick their favorite items from our vast collection of shoes, clothing, and accessories.
            </p>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '20px' }}>
              {[30, 50, 75, 100, 150].map((amount) => (
                <div key={amount} className="bt_grey" style={{ padding: '20px', textAlign: 'center', cursor: 'pointer', flex: '1 0 120px' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#C30040' }}>${amount}</div>
                  <div style={{ marginTop: '10px' }}>Gift Card</div>
                </div>
              ))}
            </div>
            <div className="showHelpForm" style={{ marginTop: '30px' }}>
              <i className="icon-flecheDroite"></i>
              <a href="/contact">Contact us for more information</a>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default GiftVoucherPage
