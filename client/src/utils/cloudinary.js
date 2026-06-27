const CLOUD_NAME = 'dal4dijej'
const BASE = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`

export function isCloudinaryUrl(url) {
  return typeof url === 'string' && url.startsWith(BASE)
}

const SIZES = [320, 480, 640, 768, 960, 1200, 1600, 2000]

function normalizeUrl(url) {
  if (!url || !isCloudinaryUrl(url)) return url
  const parts = url.split('/upload/')
  if (parts.length !== 2) return url
  return parts[1]
}

export function cloudinaryTransform(url, opts = {}) {
  if (!url || !isCloudinaryUrl(url)) return url
  const imagePath = normalizeUrl(url)
  const tx = []

  if (opts.width) tx.push(`w_${opts.width}`)
  if (opts.height) tx.push(`h_${opts.height}`)
  if (opts.crop) tx.push(`c_${opts.crop}`)
  tx.push('f_auto', 'q_auto')

  return `${BASE}/${tx.join(',')}/${imagePath}`
}

export function cloudinarySrcSet(url, widths = SIZES) {
  if (!url || !isCloudinaryUrl(url)) return undefined
  return widths
    .map((w) => `${cloudinaryTransform(url, { width: w, crop: 'limit' })} ${w}w`)
    .join(', ')
}

export function cloudinarySizes(breakpoints) {
  if (breakpoints) return breakpoints
  return '(max-width: 360px) 320px, (max-width: 540px) 480px, (max-width: 768px) 640px, (max-width: 1024px) 768px, (max-width: 1400px) 960px, 1200px'
}

export function cloudinaryPlaceholder(url) {
  if (!url || !isCloudinaryUrl(url)) return undefined
  return cloudinaryTransform(url, { width: 20, crop: 'limit' })
}
