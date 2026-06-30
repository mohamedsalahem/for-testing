import { Helmet } from 'react-helmet-async'

const SITE_NAME = 'Family Spirit'
const SITE_URL = import.meta.env.VITE_SITE_URL || 'http://localhost:5173'
const DEFAULT_OG_IMAGE = '/images/og-default.jpg'
const DEFAULT_DESC = 'Discover the latest in shoes, bags, and clothing for women, men, and children. Free delivery on orders over $50.'

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/topLogo.svg`,
  contactPoint: { '@type': 'ContactPoint', telephone: import.meta.env.VITE_SUPPORT_PHONE || '+1-800-000-0000', contactType: 'customer service' },
  sameAs: [ `${SITE_URL}/help`, `${SITE_URL}/help`, `${SITE_URL}/help` ],
}

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/products?keywords={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
}

function SEOHead({ title, description = DEFAULT_DESC, image, canonical, noindex, breadcrumb, prevPage, nextPage }) {
  const pageTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} - Shoes, Bags & Clothing`
  const ogImage = image || DEFAULT_OG_IMAGE
  const ogUrl = canonical || SITE_URL

  const breadcrumbSchema = breadcrumb && breadcrumb.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumb.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  } : null

  return (
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={ogUrl} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      {prevPage && <link rel="prev" href={prevPage.startsWith('http') ? prevPage : `${SITE_URL}${prevPage}`} />}
      {nextPage && <link rel="next" href={nextPage.startsWith('http') ? nextPage : `${SITE_URL}${nextPage}`} />}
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
      <script type="application/ld+json">{JSON.stringify(organizationSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
      {breadcrumbSchema && <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>}
    </Helmet>
  )
}

export { SEOHead, SITE_NAME, SITE_URL, DEFAULT_DESC }
