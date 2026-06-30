import { apiGet } from './client'

export async function getPageBySlug(slug) {
  return apiGet('/pages/' + slug)
}

export async function getPageMeta(slug) {
  try {
    const page = await apiGet('/pages/' + slug)
    return { title: page.title, content: page.content }
  } catch {
    return null
  }
}
