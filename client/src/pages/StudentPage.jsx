import { SEOHead } from '../components/SEOHead'

function StudentPage() {
  return (
    <>
    <SEOHead title="Student Discount" description="Get 20% off as a student. Register for your student discount at Family Spirit." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>20% off for students</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <p>
              Are you a student? Enjoy a 20% discount on all full-price items! Register with your student email address to verify your status and start saving on your favorite fashion.
            </p>
            <div style={{ marginTop: '20px' }}>
              <h3>How it works:</h3>
              <ol>
                <li>Create an account with your student email address (.edu or similar)</li>
                <li>Upload a copy of your student ID or enrollment certificate</li>
                <li>Receive your unique discount code within 48 hours</li>
                <li>Enjoy 20% off on all full-price items</li>
              </ol>
            </div>
            <div className="showHelpForm" style={{ marginTop: '30px' }}>
              <i className="icon-flecheDroite"></i>
              <a href="/register">Create your student account now</a>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default StudentPage
