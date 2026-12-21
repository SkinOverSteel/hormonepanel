import { parse, type DefaultTreeAdapterMap } from 'parse5'
import { origin } from '../lib/paths'

export function inspect(html: string) {
  const ids = new Set<string>()
  const links: string[] = []
  const canonicals: string[] = []
  const robots: string[] = []
  const titles: string[] = []
  const descriptions: string[] = []
  const medical: Record<string, unknown>[] = []
  function visit(parent: DefaultTreeAdapterMap['parentNode']) {
    for (const node of parent.childNodes) {
      if (!('tagName' in node)) continue
      const attr = (key: string) => node.attrs.find(a => a.name === key)?.value
      const id = attr('id')
      if (id) ids.add(id)
      const href = attr('href')
      if (node.tagName === 'a' && href !== undefined) links.push(href)
      if (node.tagName === 'link' && attr('rel') === 'canonical' && href) canonicals.push(href)
      if (node.tagName === 'meta') {
        if (attr('name') === 'robots') robots.push(attr('content') ?? '')
        if (attr('name') === 'description') descriptions.push(attr('content') ?? '')
      }
      const first = node.childNodes[0]
      const text = first && 'value' in first ? first.value : ''
      if (node.tagName === 'title' && parent.nodeName === 'head') titles.push(text)
      if (node.tagName === 'script' && attr('type') === 'application/ld+json') {
        for (const item of JSON.parse(text)['@graph'] ?? [])
          if (item['@type'] === 'MedicalWebPage') medical.push(item)
      }
      visit(node)
    }
  }
  visit(parse(html))
  return { ids, links, canonicals, robots, titles, descriptions, medical }
}

export type Render = ReturnType<typeof inspect>
export function brokenLinks(pages: Map<string, Render>, legacy: Map<string, Render>) {
  const broken: { from: string; href: string }[] = []
  for (const [from, page] of pages) {
    for (const href of page.links) {
      try {
        const url = new URL(href, origin + from)
        if (url.hostname !== new URL(origin).hostname) continue
        const target = pages.get(url.pathname) ?? (href.startsWith(origin + '/') && legacy.get(url.pathname))
        if (url.origin === origin && target && (!url.hash || target.ids.has(decodeURIComponent(url.hash.slice(1))))) continue
      } catch {
        // Report malformed links alongside missing routes.
      }
      broken.push({ from, href })
    }
  }
  return broken
}

export function indexingErrors(page: Render, url: string, reviewed: string | null) {
  const errors = []
  const medical = page.medical[0]
  if (page.canonicals.length !== 1 || new URL(page.canonicals[0]!).href !== url) errors.push('canonical')
  if (page.medical.length !== 1 || medical?.url !== url) errors.push('MedicalWebPage')
  if (!page.titles[0] || page.titles.length !== 1 || page.titles[0] !== medical?.name ||
      !page.descriptions[0] || page.descriptions.length !== 1 || page.descriptions[0] !== medical?.description)
    errors.push('metadata')
  const noindex = page.robots.some(value => /\b(noindex|none)\b/i.test(value))
  if (reviewed ? noindex : !noindex) errors.push('robots')
  if (reviewed ? !medical?.reviewedBy || medical.lastReviewed !== reviewed :
    medical && ('reviewedBy' in medical || 'lastReviewed' in medical)) errors.push('review attribution')
  return errors
}
