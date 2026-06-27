import { Helmet } from 'react-helmet-async'

const SITE_NAME = 'Family Spirit'
const SITE_URL = import.meta.env.VITE_SITE_URL || 'http://localhost:5173'
const DEFAULT_OG_IMAGE = '/images/og-default.jpg'
const DEFAULT_DESC = 'Discover the latest in shoes, bags, and clothing for women, men, and children. Free delivery on orders over $50.'

function SEOHead({ title, description = DEFAULT_DESC, image, canonical, noindex }) {
  const pageTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} - Shoes, Bags & Clothing`
  const ogImage = image || DEFAULT_OG_IMAGE
  const ogUrl = canonical || SITE_URL

  return (
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={ogUrl} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={ogUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content="en_US" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  )
}

export { SEOHead, SITE_NAME, SITE_URL, DEFAULT_DESC }
