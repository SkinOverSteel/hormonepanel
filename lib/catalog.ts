import { readFileSync } from 'node:fs'
import { isCatalogMarker } from '../data/catalogMarkers'
import { MARKERS } from '../data/glossary'
import { getOffer } from '../data/offers'
import { getPanel, panels } from '../data/panels'
import { reviewers } from '../data/reviewers'
import { catalogFrontmatter, reviewDate, splitContent } from './content'
import { WORKSHEET_HREF, assertCatalogFees, incompleteTotal } from './fees'

assertCatalogFees()

export function featuredTotalIncomplete(offerId: string | null) {
  if (!offerId) return false
  const offer = getOffer(offerId)
  return incompleteTotal(offer) || getPanel(offerId).effectiveCost() === null
}

export function assertWorksheetForIncompleteFees(
  path: string,
  data: { cta: { offerId: string | null }; next: { href: string } },
) {
  if (featuredTotalIncomplete(data.cta.offerId) && data.next.href !== WORKSHEET_HREF)
    throw Error('Incomplete fee totals must surface the worksheet CTA for ' + path)
}

export const bundles = panels.filter((p) => p.markerIds.length > 1)
export const matchingPanels = (markerId: string) =>
  panels.filter((p) => p.markerIds.includes(markerId) || p.calculationFor === markerId)
export const catalogPaths = [
  'tests',
  'panels',
  'cost',
  ...MARKERS.filter((m) => isCatalogMarker(m.id)).map((m) => 'tests/' + m.id),
  ...bundles.map((p) => 'panels/' + p.id),
]

export function readCatalog(path: string) {
  if (!catalogPaths.includes(path)) throw Error('Unknown catalog page ' + path)
  const file = 'content/' + path + (path.includes('/') ? '' : '/index') + '.mdx'
  const { header, body } = splitContent(readFileSync(file, 'utf8'))
  const data = catalogFrontmatter.parse(header)
  const [section, id] = path.split('/')
  if (id && section === 'panels') {
    const bundle = bundles.find((p) => p.id === id)
    if (!bundle || data.cta.offerId !== id || data.markerIds.join() !== bundle.markerIds.join())
      throw Error('Panel offer or contents disagree with the listing for ' + path)
  } else if (id) {
    const matches = matchingPanels(id)
    if (
      data.markerIds.join() !== id ||
      (matches.length ? !matches.some((p) => p.id === data.cta.offerId) : data.cta.offerId !== null)
    )
      throw Error('Test must link to a matching offer or explicitly record no match for ' + path)
  } else if (!data.cta.offerId) throw Error('Missing hub offer for ' + path)
  assertWorksheetForIncompleteFees(path, data)
  const reviewer = reviewers.find((r) => r.id === data.reviewer)
  const reviewed = reviewer ? reviewDate(file, reviewer.id) : null
  return { data, body, reviewer, reviewed }
}

export function metadataFor(path: string) {
  const { data } = readCatalog(path)
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: '/' + path },
    robots: data.stage === 'published' ? undefined : { index: false, follow: false },
  }
}
