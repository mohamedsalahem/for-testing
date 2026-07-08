import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { subscribeNewsletter } from '../api/newsletter'
import { getFooter } from '../api/menu'

const _nlCss = `
.nlMsgSuccess { color: #4caf50; font-size: 12px; margin-top: 4px; }
.nlMsgError { color: #dc2626; font-size: 12px; margin-top: 4px; }
.nlSubmitting { opacity: 0.6; pointer-events: none; }
@media screen and (max-width: 768px) {
  .footer-grid { grid-template-columns: 1fr 1fr !important; }
  .footer-brand-col { grid-column: 1 / -1; }
}
@media screen and (max-width: 480px) {
  .footer-grid { grid-template-columns: 1fr !important; }
  .footer-nl-row { flex-direction: column; }
  .footer-nl-row input { min-width: 0 !important; width: 100%; }
  .footer-nl-row button { width: 100%; }
  .footer-brands { gap: 0.8em !important; }
  .footer-brands a { width: 45%; text-align: center; }
}
`

function Footer() {
  const [nlEmail, setNlEmail] = useState('')
  const [nlMsg, setNlMsg] = useState('')
  const [nlMsgType, setNlMsgType] = useState('')
  const [nlSubmitting, setNlSubmitting] = useState(false)
  const [footerData, setFooterData] = useState(null)
  const nlSubmittedRef = useRef(false)

  useEffect(() => {
    getFooter().then(setFooterData).catch(() => {})
  }, [])

  useEffect(() => {
    if (nlMsg) {
      const timer = setTimeout(() => { setNlMsg(''); setNlMsgType('') }, 6000)
      return () => clearTimeout(timer)
    }
  }, [nlMsg])

  async function handleNewsletter() {
    if (nlSubmitting || nlSubmittedRef.current) return
    const email = nlEmail.trim()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNlMsg('Please enter a valid email address.')
      setNlMsgType('error')
      return
    }
    setNlSubmitting(true)
    nlSubmittedRef.current = true
    try {
      const result = await subscribeNewsletter(email)
      setNlMsg(result.message || 'Subscribed successfully!')
      setNlMsgType('success')
      setNlEmail('')
    } catch (err) {
      setNlMsg(err.message || 'Failed to subscribe.')
      setNlMsgType('error')
    } finally {
      setNlSubmitting(false)
      setTimeout(() => { nlSubmittedRef.current = false }, 2000)
    }
  }

  const d = footerData || {}

  const s = {
    footer: {
      background: '#3a3a3a',
      color: '#ccc',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '14px',
      lineHeight: '1.6',
    },
    topBar: {
      background: '#ab0a3d',
      color: '#fff',
      display: 'flex',
      justifyContent: 'center',
      gap: '3em',
      padding: '1.2em',
      fontSize: '13px',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      flexWrap: 'wrap',
    },
    main: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '3em 2em 2em',
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1fr',
      gap: '2em',
    },
    brand: {
      fontSize: '1.6em',
      fontWeight: 800,
      color: '#ab0a3d',
      marginBottom: '0.5em',
    },
    brandDesc: {
      color: '#aaa',
      fontSize: '13px',
      lineHeight: '1.7',
      marginBottom: '1.2em',
    },
    colTitle: {
      fontSize: '13px',
      fontWeight: 700,
      color: '#e0e0e0',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginBottom: '1em',
    },
    link: {
      display: 'block',
      color: '#aaa',
      textDecoration: 'none',
      padding: '3px 0',
      fontSize: '13px',
      transition: 'color 0.2s',
    },
    newsletter: {
      background: '#4a4a4a',
      borderRadius: '8px',
      padding: '2em',
      margin: '0 2em 2em',
      maxWidth: '1200px',
      marginInline: 'auto',
    },
    nlTitle: {
      fontSize: '18px',
      fontWeight: 700,
      color: '#e0e0e0',
      marginBottom: '0.3em',
    },
    nlSub: {
      color: '#aaa',
      fontSize: '13px',
      marginBottom: '1em',
    },
    nlRow: {
      display: 'flex',
      gap: '0.5em',
      flexWrap: 'wrap',
    },
    nlInput: {
      flex: '1',
      minWidth: '200px',
      padding: '0 1em',
      border: '1px solid #666',
      borderRadius: '6px',
      height: '44px',
      fontSize: '14px',
      outline: 'none',
      background: '#555',
      color: '#e0e0e0',
    },
    nlBtn: {
      background: '#ab0a3d',
      color: '#fff',
      border: 'none',
      borderRadius: '6px',
      padding: '0 1.8em',
      fontWeight: 700,
      cursor: 'pointer',
      fontSize: '14px',
      height: '44px',
      transition: 'background 0.2s',
    },
    social: {
      display: 'flex',
      gap: '1em',
      marginTop: '1em',
    },
    socialLink: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      background: '#555',
      color: '#ccc',
      fontSize: '18px',
      textDecoration: 'none',
      transition: 'all 0.2s',
    },
    brands: {
      borderTop: '1px solid #555',
      padding: '2em',
      maxWidth: '1200px',
      margin: '0 auto',
    },
    brandsTitle: {
      fontSize: '13px',
      fontWeight: 700,
      color: '#e0e0e0',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginBottom: '1em',
      textAlign: 'center',
    },
    brandsGrid: {
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '0.5em 1.5em',
    },
    brandLink: {
      color: '#aaa',
      textDecoration: 'none',
      fontSize: '13px',
      transition: 'color 0.2s',
    },
    bottom: {
      borderTop: '1px solid #555',
      padding: '1.5em 2em',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '1em',
      maxWidth: '1200px',
      margin: '0 auto',
      fontSize: '12px',
      color: '#888',
    },
    flagsRow: {
      display: 'flex',
      gap: '0.5em',
      alignItems: 'center',
    },
  }

  return (
    <footer style={s.footer}>
      <style>{_nlCss}</style>

      {/* Top services bar */}
      <div style={s.topBar} className="footer-topbar">
        <span>✦ Fast delivery</span>
        <span>✧ Free returns — 30 days</span>
        <span>✦ Need help? Contact us</span>
      </div>

      {/* Newsletter */}
      <div style={s.newsletter}>
        <div style={s.nlTitle}>{(d.newsletter && d.newsletter.title) || 'Stay in the loop'}</div>
        <div style={s.nlSub}>{(d.newsletter && d.newsletter.subtitle) || 'Sign up for exclusive offers and a'} <b>{(d.newsletter && d.newsletter.discount) || '$5'}</b> {(d.newsletter && d.newsletter.description) || 'discount on your first order'}</div>
        <div style={s.nlRow} className="footer-nl-row">
          <label htmlFor="mail" className="sr-only">Email address</label>
          <input type="email" id="mail" name="email" placeholder="Enter your email" value={nlEmail} onChange={(e) => { setNlEmail(e.target.value); if (nlMsgType) { setNlMsg(''); setNlMsgType('') } }} aria-describedby="nl-result" style={{ ...s.nlInput, opacity: nlSubmitting ? 0.6 : 1 }} disabled={nlSubmitting} />
          <button onClick={handleNewsletter} type="button" disabled={nlSubmitting} style={{ ...s.nlBtn, opacity: nlSubmitting ? 0.6 : 1 }} onMouseEnter={e => { if (!nlSubmitting) e.currentTarget.style.background = '#c40d48' }} onMouseLeave={e => { if (!nlSubmitting) e.currentTarget.style.background = '#ab0a3d' }}>{nlSubmitting ? 'Subscribing...' : 'Subscribe'}</button>
        </div>
        <div id="nl-result" className={nlMsgType === 'error' ? 'nlMsgError' : nlMsgType === 'success' ? 'nlMsgSuccess' : ''} role={nlMsgType ? 'status' : undefined} style={{ marginTop: '4px' }}>{nlMsg}</div>
      </div>

      {/* Main grid */}
      <div style={s.main} className="footer-grid">
        <div className="footer-brand-col">
          <div style={s.brand}>I-outfit</div>
          <div style={s.brandDesc}>
            {(d.survey && d.survey.description) || 'Your destination for curated fashion. Discover trends, top brands, and exclusive pieces that define your style.'}
          </div>
          <div style={{ marginTop: '1.5em' }}>
            <div style={{ ...s.colTitle, fontSize: '11px', color: '#fff' }}>{(d.social && d.social.title) || 'Follow us'}</div>
            <div style={s.social}>
              {(d.social && d.social.platforms || []).map(p => (
                <a key={p.name} href={p.link} target="_blank" title={p.name} rel="noopener" style={s.socialLink}
                  onMouseEnter={e => { e.currentTarget.style.background = '#ab0a3d'; e.currentTarget.style.color = '#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#555'; e.currentTarget.style.color = '#ccc' }}>
                  <i className={p.icon}></i>
                </a>
              ))}
            </div>
          </div>
        </div>

        {(d.columns || []).map(col => (
          <div key={col.title}>
            <div style={s.colTitle}>{col.title}</div>
            {(col.links || []).map(link => (
              <a key={link.label} href={link.link} style={s.link}
                onMouseEnter={e => { e.currentTarget.style.color = '#fff' }}
                onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>
                {link.label}
              </a>
            ))}
          </div>
        ))}

        {(d.columns || []).length === 0 && <>
          <div>
            <div style={s.colTitle}>Shop</div>
            <a href="/women" style={s.link} onMouseEnter={e => { e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>Women</a>
            <a href="/men" style={s.link} onMouseEnter={e => { e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>Men</a>
            <a href="/bags" style={s.link} onMouseEnter={e => { e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>Bags</a>
            <a href="/beauty" style={s.link} onMouseEnter={e => { e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>Beauty</a>
          </div>
          <div>
            <div style={s.colTitle}>Help</div>
            <a href="/contact" style={s.link} onMouseEnter={e => { e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>Contact</a>
            <a href="/faq" style={s.link} onMouseEnter={e => { e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>FAQ</a>
            <a href="/returns" style={s.link} onMouseEnter={e => { e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>Returns</a>
            <a href="/help" style={s.link} onMouseEnter={e => { e.currentTarget.style.color = '#fff' }} onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>Help Center</a>
          </div>
        </>}
      </div>

      {/* Brands */}
      {(d.topBrands || []).length > 0 && (
        <div style={s.brands}>
          <div style={s.brandsTitle}>Our Brands</div>
          <div style={s.brandsGrid} className="footer-brands">
            {(d.topBrands || []).map(b => (
              <Link key={b.slug} to={'/brands/' + b.slug} style={s.brandLink}
                onMouseEnter={e => { e.currentTarget.style.color = '#fff' }}
                onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>
                {b.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Bottom */}
      <div style={s.bottom}>
        <div className="footer-brand-col">&copy; {new Date().getFullYear()} I-outfit. All rights reserved.</div>
        <div style={{ display: 'flex', gap: '1.5em', alignItems: 'center' }}>
          <Link to="/mobile/women" style={{ color: '#aaa', textDecoration: 'none', transition: 'color 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.color = '#fff' }}
            onMouseLeave={e => { e.currentTarget.style.color = '#aaa' }}>Mobile</Link>
          <span style={{ color: '#444' }}>|</span>
          <span style={{ color: '#aaa' }}>Classic</span>
          <div style={s.flagsRow}>
            {(d.flags || []).map(f => (
              <Link key={f.code} to="/" title={f.label}>
                <img className="lazy" src="/images/trans.gif" data-original={'/images/flags/flag_' + f.code + '.png'} alt={f.label} style={{ width: '20px', height: 'auto', borderRadius: '2px', opacity: 0.7, transition: 'opacity 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.opacity = '1' }}
                  onMouseLeave={e => { e.currentTarget.style.opacity = '0.7' }} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer