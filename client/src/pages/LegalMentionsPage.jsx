import { SEOHead } from '../components/SEOHead'

function LegalMentionsPage() {
  return (
    <>
    <SEOHead title="Legal Mentions" description="Legal information about Family Spirit." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Legal Mentions</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>Publisher Information</h2>
            <p>
              This website is published by Family Spirit, a company registered under the laws of the State of Delaware.
            </p>
            <p>
              Registered address: 123 Fashion Avenue, Suite 400, Wilmington, DE 19801, United States.
            </p>

            <h2>Contact</h2>
            <p>
              Email: support@familyspirit.com<br />
              Phone: +1 (555) 123-4567
            </p>

            <h2>Hosting</h2>
            <p>
              This website is hosted by Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, United States.
            </p>

            <h2>Intellectual Property</h2>
            <p>
              All content on this website, including text, images, logos, and product descriptions, is the property of Family Spirit or its content providers and is protected by applicable intellectual property laws.
            </p>

            <h2>Limitation of Liability</h2>
            <p>
              Family Spirit shall not be held liable for any direct or indirect damages resulting from the use of this website or the inability to access it.
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default LegalMentionsPage
