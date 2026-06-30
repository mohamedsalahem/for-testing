const CLOUD_NAME = 'dal4dijej'
const BASE_PATTERN = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/`

export function optimizeCloudinaryUrl(url, width) {
  if (!url || !url.startsWith(BASE_PATTERN)) return url

  const uploadIndex = url.indexOf('/upload/')
  if (uploadIndex === -1) return url

  const afterUpload = url.slice(uploadIndex + 8)
  const transforms = width ? `w_${width},q_auto,f_auto` : 'q_auto,f_auto'
  return `${url.slice(0, uploadIndex)}/upload/${transforms}/${afterUpload}`
}
