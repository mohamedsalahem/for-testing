import { SEOHead } from '../components/SEOHead'

function AboutPage() {
  return (
    <>
    <SEOHead title="About Us" description="Learn more about Family Spirit and our mission." />
    <div id="parent">
      <div className="panier_title">
        <div><h1>About Family Spirit</h1></div>
      </div>
      <div id="contenu">
        <div className="info_livraison">
          <div className="panier_contenu">
            <h2>Our Story</h2>
            <p>
              Family Spirit was founded with a simple mission: to provide fashion-forward footwear, bags, and accessories for the whole family. We believe that style should be accessible, comfortable, and sustainable.
            </p>

            <h2>Our Values</h2>
            <p>
              We are committed to offering high-quality products at competitive prices. Our team carefully curates each collection to ensure that every item meets our standards of comfort, durability, and design.
            </p>
            <p>
              Sustainability is at the heart of what we do. We work with brands that share our commitment to ethical production and environmental responsibility.
            </p>

            <h2>Our Team</h2>
            <p>
              Our team is composed of passionate fashion enthusiasts, dedicated customer service professionals, and logistics experts who work tirelessly to bring you the best shopping experience possible.
            </p>

            <h2>Contact Us</h2>
            <p>
              Have a question or feedback? We would love to hear from you. Visit our <a href="/contact">contact page</a> to get in touch with our team.
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default AboutPage
