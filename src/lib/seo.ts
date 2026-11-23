import { createContext, useContext, useEffect } from 'react'

export const SITE = {
  name: 'hormonepanel',
  url: 'https://hormonepanel.com',
  defaultTitle: 'hormonepanel — Understand your hormone panel before you pay for one',
  defaultDescription:
    'Evidence-graded, plain-language guidance on hormone panels: what each marker means, how timing and collection change results, and an honest price-and-contents comparison of popular lab options. We sell nothing and disclose every referral fee.',
  ogImage: 'https://hormonepanel.com/og-image.png',
}

type MetaAttr = 'name' | 'property'

interface SeoInput {
  /** Page-specific title; combined with the site name. Omit on the home page. */
  title?: string
  description?: string
  /** Route path, e.g. "/compare" — used for canonical + og:url. */
  path: string
  noindex?: boolean
  type?: 'website' | 'article'
  /** Optional JSON-LD structured data object. */
  jsonLd?: Record<string, unknown>
}

function upsertMeta(attr: MetaAttr, key: string, content: string) {
  if (typeof document === 'undefined') return
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel: string, href: string) {
  if (typeof document === 'undefined') return
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

const JSONLD_ID = 'hp-jsonld'

function setJsonLd(data?: Record<string, unknown>) {
  if (typeof document === 'undefined') return
  const existing = document.getElementById(JSONLD_ID)
  if (!data) {
    existing?.remove()
    return
  }
  const el = existing ?? document.createElement('script')
  el.id = JSONLD_ID
  el.setAttribute('type', 'application/ld+json')
  el.textContent = JSON.stringify(data)
  if (!existing) document.head.appendChild(el)
}

export const SeoContext = createContext<((input: SeoInput) => void) | null>(null)

export function useSeo(input: SeoInput) {
  const record = useContext(SeoContext)
  record?.(input)
  const { title, description, path, type = 'website', jsonLd, noindex } = input
  const fullTitle = title ? `${title} · ${SITE.name}` : SITE.defaultTitle
  const desc = description ?? SITE.defaultDescription
  const url = SITE.url + path
  const jsonLdStr = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    document.title = fullTitle
    upsertMeta('name', 'description', desc)
    upsertMeta('property', 'og:title', title ?? SITE.defaultTitle)
    upsertMeta('property', 'og:description', desc)
    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:site_name', SITE.name)
    upsertMeta('property', 'og:image', SITE.ogImage)
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', title ?? SITE.defaultTitle)
    upsertMeta('name', 'twitter:description', desc)
    upsertMeta('name', 'twitter:image', SITE.ogImage)
    if (noindex) {
      upsertMeta('name', 'robots', 'noindex')
      document.head.querySelector('link[rel="canonical"]')?.remove()
    } else {
      document.head.querySelector('meta[name="robots"]')?.remove()
      upsertLink('canonical', url)
    }
    setJsonLd(jsonLd)
    // jsonLdStr is included so the effect re-runs when the structured data changes.
  }, [fullTitle, desc, title, type, url, jsonLd, jsonLdStr, noindex])
}
