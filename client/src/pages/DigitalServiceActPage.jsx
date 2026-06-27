import { SEOHead } from '../components/SEOHead'

function DigitalServiceActPage() {
  return (
    <>
    <SEOHead title="Digital Service Act" description="Information about the Digital Service Act compliance." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Digital Service Act</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>About the Digital Service Act</h2>
            <p>
              The Digital Service Act (DSA) is a European Union regulation that aims to create a safer digital space by clarifying the responsibilities of online platforms. Family Spirit is committed to full compliance with the DSA requirements.
            </p>

            <h2>Point of Contact</h2>
            <p>
              In accordance with the DSA, we designate the following point of contact for regulatory authorities and users:
            </p>
            <p>
              Email: dsa@familyspirit.com<br />
              Address: 123 Fashion Avenue, Suite 400, Wilmington, DE 19801, United States
            </p>

            <h2>Content Moderation</h2>
            <p>
              We have implemented transparent content moderation policies. Users can report content that they believe violates our terms of service or applicable laws. We review all reports promptly and take appropriate action.
            </p>

            <h2>Transparency Reporting</h2>
            <p>
              We publish periodic transparency reports detailing our content moderation activities, including the number of items removed, the number of user complaints received, and the actions taken.
            </p>

            <h2>User Rights</h2>
            <p>
              Users have the right to access clear information about our content moderation decisions, to appeal decisions affecting their content, and to seek out-of-court dispute resolution.
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default DigitalServiceActPage
