import { SEOHead } from '../components/SEOHead'

function PrivacyPolicyPage() {
  return (
    <>
    <SEOHead title="Privacy Policy" description="Read the Family Spirit privacy policy." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>Privacy Policy</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>Data Controller</h2>
            <p>
              Family Spirit is committed to protecting your privacy. This policy explains how we collect, use, and safeguard your personal data.
            </p>
            <h2>Information We Collect</h2>
            <p>
              We collect personal information you provide when creating an account, placing an order, or contacting us. This includes your name, email address, shipping address, and payment information.
            </p>
            <h2>How We Use Your Data</h2>
            <p>
              We use your data to process orders, communicate with you, improve our services, and send marketing communications if you have opted in.
            </p>
            <h2>Data Sharing</h2>
            <p>
              We do not sell your personal data. We may share information with trusted third parties for payment processing, shipping, and analytics purposes.
            </p>
            <h2>Your Rights</h2>
            <p>
              You have the right to access, correct, or delete your personal data. You can exercise these rights by logging into your account or contacting us.
            </p>
            <h2>Cookies</h2>
            <p>
              We use cookies to enhance your browsing experience. You can manage cookie preferences in your browser settings.
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default PrivacyPolicyPage
