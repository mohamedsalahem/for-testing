import { useState, useEffect } from 'react'
import { submitContact } from '../api/contact'
import { getPageBySlug } from '../api/pages'
import { safeParseCMS, buildMeta } from '../utils/cms'
import { SEOHead } from '../components/SEOHead'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'

function ContactPage() {
  const [page, setPage] = useState(null)
  const [pageLoading, setPageLoading] = useState(true)
  const [pageError, setPageError] = useState(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    getPageBySlug('contact')
      .then(data => { setPage(data); setPageLoading(false) })
      .catch(err => { setPageError(err.message); setPageLoading(false) })
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!name || !email || !subject || !message) { setError('All fields are required.'); return }
    setLoading(true)
    try {
      await submitContact({ name, email, subject, message })
      setSent(true)
    } catch (err) {
      setError(err.message || 'Failed to send message.')
    } finally {
      setLoading(false)
    }
  }

  const data = page ? safeParseCMS(page.content) : null
  const meta = buildMeta(page, { title: 'Contact Us', description: 'Get in touch with the Family Spirit team.' })

  if (pageLoading) return <div id="parent"><LoadingState>Loading...</LoadingState></div>
  if (pageError) return <div id="parent"><ErrorState message={pageError} /></div>

  return (
    <>
    <SEOHead title={meta.title} description={meta.description} />
    <div id="parent">
      <div className="panier_title">
        <div><h1>{page.title}</h1></div>
      </div>
      <div id="contenu">
        <div className="content_login">
          <div id="loginFormDiv" className="contentGLogin">
            <div className="h2overlay">Send us a message</div>
            {data.intro && <div className="panier_contenu" style={{ marginBottom: '1rem', padding: '0 1rem' }}><p>{data.intro}</p></div>}
            {data.address && <div className="panier_contenu" style={{ marginBottom: '0.5rem', padding: '0 1rem' }}><p><b>Address:</b> {data.address}</p></div>}
            {data.phone && <div className="panier_contenu" style={{ marginBottom: '0.5rem', padding: '0 1rem' }}><p><b>Phone:</b> {data.phone}</p></div>}
            {data.email && <div className="panier_contenu" style={{ marginBottom: '0.5rem', padding: '0 1rem' }}><p><b>Email:</b> {data.email}</p></div>}
            {data.hours && <div className="panier_contenu" style={{ marginBottom: '0.5rem', padding: '0 1rem' }}><p><b>Hours:</b> {data.hours}</p></div>}
            {data.officeDescription && <div className="panier_contenu" style={{ marginBottom: '1rem', padding: '0 1rem' }}><p>{data.officeDescription}</p></div>}
            <div className="loginContent">
              {sent ? (
                <div>
                  <p>Thank you for your message. We will get back to you as soon as possible.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="line">
                    <div className="label">Full name</div>
                    <input type="text" className="inputGrey" placeholder="Full name" required value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="fin-div"></div>
                  <div className="line">
                    <div className="label">Email</div>
                    <input type="email" className="inputGrey" placeholder="Email address" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="fin-div"></div>
                  <div className="line">
                    <div className="label">Subject</div>
                    <input type="text" className="inputGrey" placeholder="Subject" required value={subject} onChange={(e) => setSubject(e.target.value)} />
                  </div>
                  <div className="fin-div"></div>
                  <div className="line">
                    <div className="label">Message</div>
                    <textarea className="inputGrey" rows="5" placeholder="Your message" required style={{ width: '100%', boxSizing: 'border-box' }} value={message} onChange={(e) => setMessage(e.target.value)}></textarea>
                  </div>
                  <div className="fin-div"></div>
                  {error && <div className="registration_error" style={{ margin: '0.5em 0' }}>{error}</div>}
                  <div className="line">
                    <button type="submit" className="btn btn-rouge" disabled={loading}>{loading ? 'Sending...' : 'Send'}</button>
                  </div>
                </form>
              )}
            </div>
            <div className="loginBottom"></div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default ContactPage