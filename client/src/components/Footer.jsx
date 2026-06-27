import { useState } from 'react'
import { subscribeNewsletter } from '../api/newsletter'

function Footer() {
  const [nlEmail, setNlEmail] = useState('')
  const [nlMsg, setNlMsg] = useState('')

  async function handleNewsletter() {
    if (!nlEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nlEmail)) {
      setNlMsg('Please enter a valid email address.')
      return
    }
    try {
      const result = await subscribeNewsletter(nlEmail)
      setNlMsg(result.message || 'Subscribed successfully!')
    } catch (err) {
      setNlMsg(err.message || 'Failed to subscribe.')
    }
  }

  return (
    <div id="footer">
      <div className="footer_services">
        <div><i className="icon-livraisonGratuite"></i><div>fast delivery*<br /></div></div>
        <div><i className="icon-retourGratuit"></i><div>free  returns*<br />for up to 30 days</div></div>
        <div><i className="icon-telephone"></i>Need help</div>
      </div>
      <div className="blocks_footer">
        <div className="block_footer">
          <div id="newsletter_footer">
            <div className="footer_title">Newsletter</div>
            <div className="block_footer_txt">Receive a discount of <b>$5</b> and all our exclusive offers</div>
            <label htmlFor="mail" style={{ display: 'none' }}>Email address </label>
            <input type="text" id="mail" name="email" placeholder="Email address " value={nlEmail} onChange={(e) => setNlEmail(e.target.value)} />
            <div id="result">{nlMsg}</div>
            <div>
              <div className="footer_news_info">By signing up, you can benefit from all of our exclusive offers.</div>
              <div className="footer_news_checkboxes">
                <div>
                  <label className="toggle"><input type="radio" value="F" name="gender" /><span className="slider round"></span></label>
                  <span>Women's fashion</span>
                </div>
                <div>
                  <label className="toggle"><input type="radio" value="H" name="gender" /><span className="slider round"></span></label>
                  <span>Men's fashion</span>
                </div>
              </div>
              <div id="result2"></div>
              <span id="newsSubscribe" className="btn" style={{ cursor: 'pointer' }} onClick={handleNewsletter}>Register</span>
            </div>
          </div>
        </div>
        <div className="block_footer">
          <div id="footer_avis">
            <div className="footer_title">Your opinion counts</div>
            <div className="block_footer_txt">Help us improve our site by answering our satisfaction survey and receive <b>$10</b></div>
            <a href="/contact" className=""><div><span className="btn">Get started <i className="icon-flecheDroite"></i></span></div></a>
          </div>
          <div className="div_panelvp">
            For the chance to win <b>100 EUR</b> if you join our panel
            <a href="https://net.panelvp.com" target="_blank" rel="noopener" title="Panel VP"><span className="btn">Have a go</span></a>
          </div>
        </div>
      </div>
      <div className="blocks_footer">
        <div className="block_footer"><div className="footer_title">Win $10</div><a href="/sponsor"><button className="btn">Sponsor your friends</button></a></div>
        <div className="block_footer">
          <div className="footer_title">20% off for students</div>
          <a href="/student"><button className="btn">Register</button></a>
        </div>
      </div>
      <div className="block_footer_links">
        <div></div>
        <div className="block_footer_column">
          <div className="footer_title">Universe</div>
          <div className="footerLinks">
            <a href="/brands" className="footer">Brands</a>
            <a href="/bags" className="footer">Bags</a>
            <a href="/accessories" className="footer">Bags & accessories</a>
            <a href="/new-arrivals" className="footer">New arrivals</a>
            <a href="/clearance" className="footer">Outlet</a>
            <a href="/large-sizes" className="footer">Large sizes</a>
            <a href="/trends-fashion?category=2" className="footer">Trends</a>
          </div>
        </div>
        <div className="block_footer_column">
          <div className="footer_title">Help & Contact</div>
          <div className="footerLinks">
            <a href="/help" target="_blank">Contact</a>
            <a href="/faq">F.A.Q.</a>
            <a href="/terms-and-conditions">Terms & Conditions</a>
            <a href="/legal-mentions">Legal Mentions</a>
            <a href="/data-protection">Data Protection Policy</a>
          </div>
        </div>
        <div className="block_footer_column">
          <div className="footer_title">Services</div>
          <div className="footerLinks">
            <a href="/marketplace">Marketplace</a>
          </div>
        </div>
        <div className="block_footer_column">
          <div className="footer_title">About</div>
          <div className="footerLinks">
            <a href="/about" className="footer">About Us</a>
            <a href="/digital-service-act" className="footer">Digital Service Act</a>
            <a href="/mobile-app">Download the application for <u>iOS and Android</u></a>
            <a href="/gift-voucher">Give a gift card, from $30 to $150</a>
          </div>
        </div>
        <div></div>
      </div>
      <div className="footer_share">
        <span className="footer_title">Follow us on</span>
        <a href="/help" target="_blank" title="Facebook" rel="noopener"><i className="icon-facebook"></i></a>
        <a href="/help" target="_blank" title="Twitter" rel="noopener"><i className="icon-twitter"></i></a>
        <a href="/help" target="_blank" title="Instagram" rel="noopener"><i className="icon-instagram"></i></a>
      </div>
      <div className="footerInfos_ref"></div>
      <div id="topBrands4footer">
        <div className="home_title">Our brands</div>
        <a href="/brands/birkenstock" className="bestBrand">BIRKENSTOCK</a>
        <a href="/brands/adidas">adidas</a>
        <a href="/brands/converse">Converse</a>
        <a href="/brands/crocs" className="bestBrand">Crocs</a>
        <a href="/brands/geox">Geox</a>
        <a href="/brands/puma">Puma</a>
        <a href="/brands/vans">Vans</a>
        <a href="/brands/timberland" className="bestBrand">Timberland</a>
        <a href="/brands/nike">Nike</a>
        <a href="/brands/new-balance">New Balance</a>
      </div>
      <div id="liens_footer">
        <a className="link_footer" href="/mobile/women">Mobile</a>
        <span className="pipe_footer">|</span>
        <b><span className="link_footer">Classic</span></b>
      </div>
      <div className="flags">
        <a href="/"><img className="lazy" src="/images/trans.gif" data-original="/images/flags/flag_fr.png" alt="France" title="France" /></a>
        <a href="/"><img className="lazy" src="/images/trans.gif" data-original="/images/flags/flag_gb.png" alt="United Kingdom" title="United Kingdom" /></a>
        <a href="/"><img className="lazy" src="/images/trans.gif" data-original="/images/flags/flag_it.png" alt="Italia" title="Italia" /></a>
        <a href="/"><img className="lazy" src="/images/trans.gif" data-original="/images/flags/flag_es.png" alt="España" title="España" /></a>
        <a href="/"><img className="lazy" src="/images/trans.gif" data-original="/images/flags/flag_de.png" alt="Deutschland" title="Deutschland" /></a>
      </div>
    </div>
  )
}

export default Footer
