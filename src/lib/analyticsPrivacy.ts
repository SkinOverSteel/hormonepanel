import { SITE } from './seo'

export function limitAnalyticsUrl<T extends { url: string }>(event: T): T | null {
  try {
    const url = new URL(event.url, SITE.url)
    const path = decodeURIComponent(url.pathname).replace(/\/+$/, '').toLowerCase()
    if (path === '/tools/results-worksheet') return null
    return { ...event, url: url.origin + url.pathname }
  } catch {
    return null
  }
}
