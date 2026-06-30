import DOMPurify from 'dompurify'

export function safeParseCMS(content) {
  if (!content) return { meta: {}, sections: [] }
  try {
    const parsed = JSON.parse(content)
    return {
      meta: parsed.meta || {},
      sections: Array.isArray(parsed.sections) ? parsed.sections : [],
      intro: parsed.intro || '',
      steps: Array.isArray(parsed.steps) ? parsed.steps : [],
      ctaText: parsed.ctaText || '',
      ctaHref: parsed.ctaHref || '',
      bottomLink: parsed.bottomLink || null,
    }
  } catch {
    return { meta: {}, sections: [], intro: '', steps: [], ctaText: '', ctaHref: '', bottomLink: null }
  }
}

export function sanitizeHTML(html) {
  if (!html) return ''
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'span', 'h2', 'h3', 'h4'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'id'],
  })
}

export function buildMeta(pageData, defaults) {
  const cms = safeParseCMS(pageData?.content)
  const meta = cms.meta || {}
  return {
    title: meta.title || pageData?.title || defaults.title || '',
    description: meta.description || defaults.description || '',
    keywords: meta.keywords || defaults.keywords || '',
    canonical: meta.canonical || defaults.canonical || '',
    ogTitle: meta.ogTitle || meta.title || defaults.title || '',
    ogDescription: meta.ogDescription || meta.description || defaults.description || '',
    ogImage: meta.ogImage || defaults.ogImage || '',
    twitterCard: meta.twitterCard || defaults.twitterCard || 'summary',
  }
}
