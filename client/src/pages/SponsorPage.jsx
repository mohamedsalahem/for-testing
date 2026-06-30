import { useState } from 'react'
import { SEOHead } from '../components/SEOHead'
import { submitSponsor } from '../api/sponsor'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'

function SponsorPage() {
  const [friendEmail, setFriendEmail] = useState('')
  const [senderName, setSenderName] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await submitSponsor({ senderName, friendEmail })
      setSent(true)
    } catch (err) {
      setError(err.message || 'Failed to send invitation')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
    <SEOHead title="Sponsor a Friend" description="Sponsor your friends and earn rewards at Family Spirit." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Sponsor Your Friends</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>Win $10 for Each Friend</h2>
            <p>
              Share the Family Spirit experience with your friends and family! For every friend who makes their first purchase using your referral link, you will receive a $10 reward.
            </p>

            <h2>How it works</h2>
            <p>
              1. Share your unique referral link with friends and family.<br />
              2. Your friend creates an account and places their first order.<br />
              3. You receive a $10 credit once their order is confirmed.
            </p>

            <h2>Refer a Friend</h2>
          </div>
        </div>

        <div className="content_login">
          <div id="loginFormDiv" className="contentGLogin">
            <div className="h2overlay">Invite your friends</div>
            <div className="loginContent">
              {submitting && !error && <LoadingState />}
              {error && <ErrorState message={error} onRetry={() => setError(null)} />}
              {sent ? (
                <div>
                  <p>Your invitation has been sent! Thank you for spreading the word.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="line">
                    <div className="label">Your friend's email</div>
                    <input type="email" className="inputGrey" placeholder="Friend's email address" required value={friendEmail} onChange={(e) => setFriendEmail(e.target.value)} />
                  </div>
                  <div className="fin-div"></div>
                  <div className="line">
                    <div className="label">Your name</div>
                    <input type="text" className="inputGrey" placeholder="Your name" required value={senderName} onChange={(e) => setSenderName(e.target.value)} />
                  </div>
                  <div className="fin-div"></div>
                  <div className="line">
                    <button type="submit" className="btn btn-rouge" disabled={submitting}>Send invitation</button>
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

export default SponsorPage
