import { useState } from 'react'
import { SEOHead } from '../components/SEOHead'

const sections = [
  { heading: 'Scope', content: 'This Data Protection Policy outlines how Family Spirit handles, processes, and protects personal data in compliance with applicable data protection laws.' },
  { heading: 'Data Collection', content: 'We collect only the data necessary for processing your orders and improving your shopping experience. This is limited to identification data, contact details, and transaction history.' },
  { heading: 'Data Security', content: 'We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.' },
  { heading: 'Data Retention', content: 'We retain your personal data only as long as necessary for the purposes for which it was collected, or as required by applicable law.' },
  { heading: 'Your Rights', content: 'Under data protection law, you have the right to request access to, rectification, or erasure of your personal data. You also have the right to restrict processing and data portability. To exercise these rights, please contact our Data Protection Officer through the contact form on our website.' },
]

function DataProtectionPage() {
  const [openSection, setOpenSection] = useState(null)

  function toggle(i) {
    setOpenSection(prev => prev === i ? null : i)
  }

  function handleKey(e, i) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(i) }
  }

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
            {sections.map((sec, i) => (
              <div key={i}>
                <h2
                  onClick={() => toggle(i)}
                  onKeyDown={(e) => handleKey(e, i)}
                  tabIndex={0}
                  role="button"
                  aria-expanded={openSection === i}
                  style={{ cursor: 'pointer', userSelect: 'none' }}
                >
                  {sec.heading}
                </h2>
                {openSection === i && <p>{sec.content}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

export default DataProtectionPage
