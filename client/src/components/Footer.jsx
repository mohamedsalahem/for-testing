import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { subscribeNewsletter } from '../api/newsletter'
import { getFooter } from '../api/menu'

function Footer() {
  const [nlEmail, setNlEmail] = useState('')
  const [nlMsg, setNlMsg] = useState('')
  const [footerData, setFooterData] = useState(null)

  useEffect(() => {
    getFooter().then(setFooterData).catch(() => {})
  }, [])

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

  const d = footerData || {}

  return (
    <footer id="footer">
      <div className="footer_services">
        <div><i className="icon-livraisonGratuite"></i><div>fast delivery*<br /></div></div>
        <div><i className="icon-retourGratuit"></i><div>free  returns*<br />for up to 30 days</div></div>
        <div><i className="icon-telephone"></i>Need help</div>
      </div>
      <div className="blocks_footer">
        <div className="block_footer">
          <div id="newsletter_footer">
            <div className="footer_title">{(d.newsletter && d.newsletter.title) || 'Newsletter'}</div>
            <div className="block_footer_txt">{(d.newsletter && d.newsletter.subtitle) || 'Receive a discount of'} <b>{(d.newsletter && d.newsletter.discount) || '$5'}</b> {(d.newsletter && d.newsletter.description) || 'and all our exclusive offers'}</div>
            <label htmlFor="mail" className="sr-only">Email address </label>
            <input type="text" id="mail" name="email" placeholder="Email address " value={nlEmail} onChange={(e) => setNlEmail(e.target.value)} />
            <div id="result">{nlMsg}</div>
            <div>
              <div className="footer_news_info">By signing up, you can benefit from all of our exclusive offers.</div>
              <div className="footer_news_checkboxes">
                {(d.newsletter && d.newsletter.genders || []).map(g => (
                  <div key={g.value}>
                    <label className="toggle"><input type="radio" value={g.value} name="gender" /><span className="slider round"></span></label>
                    <span>{g.label}</span>
                  </div>
                ))}
              </div>
              <div id="result2"></div>
              <button id="newsSubscribe" className="btn" onClick={handleNewsletter} type="button">Register</button>
            </div>
          </div>
        </div>
        <div className="block_footer">
          <div id="footer_avis">
            <div className="footer_title">{(d.survey && d.survey.title) || 'Your opinion counts'}</div>
            <div className="block_footer_txt">{(d.survey && d.survey.description) || 'Help us improve our site by answering our satisfaction survey and receive'} <b>{(d.survey && d.survey.reward) || '$10'}</b></div>
            <a href={(d.survey && d.survey.link) || '/contact'} className=""><div><span className="btn">Get started <i className="icon-flecheDroite"></i></span></div></a>
          </div>
          {d.panel && (
          <div className="div_panelvp">
            {d.panel.description || 'For the chance to win'} <b>{d.panel.reward || '100 EUR'}</b> {d.panel.text || 'if you join our panel'}
            <a href={d.panel.link || 'https://net.panelvp.com'} target="_blank" rel="noopener" title="Panel VP"><span className="btn">{d.panel.linkText || 'Have a go'}</span></a>
          </div>
          )}
        </div>
      </div>
      <div className="blocks_footer">
        {d.sponsor && (
        <div className="block_footer"><div className="footer_title">{d.sponsor.title || 'Win $10'}</div><a href={d.sponsor.link || '/sponsor'}><button className="btn">{d.sponsor.buttonText || 'Sponsor your friends'}</button></a></div>
        )}
        {d.student && (
        <div className="block_footer">
          <div className="footer_title">{d.student.title || '20% off for students'}</div>
          <a href={d.student.link || '/student'}><button className="btn">{d.student.buttonText || 'Register'}</button></a>
        </div>
        )}
      </div>
      <div className="block_footer_links">
        <div></div>
        {(d.columns || []).map(col => (
          <div key={col.title} className="block_footer_column">
            <div className="footer_title">{col.title}</div>
            <div className="footerLinks">
              {col.links.map(link => (
                <a key={link.label} href={link.link} className="footer">{link.label}</a>
              ))}
            </div>
          </div>
        ))}
        <div></div>
      </div>
      {d.social && (
      <div className="footer_share">
        <span className="footer_title">{d.social.title || 'Follow us on'}</span>
        {(d.social.platforms || []).map(p => (
          <a key={p.name} href={p.link} target="_blank" title={p.name} rel="noopener"><i className={p.icon}></i></a>
        ))}
      </div>
      )}
      <div className="footerInfos_ref"></div>
      <div id="topBrands4footer">
        <div className="home_title">Our brands</div>
        {(d.topBrands || []).map(b => (
          <Link key={b.slug} to={'/brands/' + b.slug} className={b.isBest ? 'bestBrand' : ''}>{b.name}</Link>
        ))}
      </div>
      <div id="liens_footer">
        <Link className="link_footer" to="/mobile/women">Mobile</Link>
        <span className="pipe_footer">|</span>
        <b><span className="link_footer">Classic</span></b>
      </div>
      <div className="flags">
        {(d.flags || []).map(f => (
          <Link key={f.code} to="/"><img className="lazy" src="/images/trans.gif" data-original={'/images/flags/flag_' + f.code + '.png'} alt={f.label} title={f.label} /></Link>
        ))}
      </div>
    </footer>
  )
}

export default Footer