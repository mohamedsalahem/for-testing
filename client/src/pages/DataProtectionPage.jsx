import { SEOHead } from '../components/SEOHead'

function DataProtectionPage() {
  return (
    <>
    <SEOHead title="Data Protection Policy" description="Read our policy on data protection and your privacy." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Data Protection Policy</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>Scope</h2>
            <p>
              This Data Protection Policy outlines how Family Spirit handles, processes, and protects personal data in compliance with applicable data protection laws.
            </p>
            <h2>Data Collection</h2>
            <p>
              We collect only the data necessary for processing your orders and improving your shopping experience. This is limited to identification data, contact details, and transaction history.
            </p>
            <h2>Data Security</h2>
            <p>
              We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.
            </p>
            <h2>Data Retention</h2>
            <p>
              We retain your personal data only as long as necessary for the purposes for which it was collected, or as required by applicable law.
            </p>
            <h2>Your Rights</h2>
            <p>
              Under data protection law, you have the right to request access to, rectification, or erasure of your personal data. You also have the right to restrict processing and data portability.
            </p>
            <p>
              To exercise these rights, please contact our Data Protection Officer through the contact form on our website.
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default DataProtectionPage
